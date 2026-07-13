import "server-only";

import {
  configurationOptions,
  type Configuration,
} from "@/entities/configuration";
import { calculateEstimate } from "@/entities/estimate";
import {
  createWebhookLeadGateway,
  mockLeadGateway,
  type LeadGateway,
} from "@/entities/lead/server";
import { serverEnv } from "@/shared/config/env";
import { errorReporter } from "@/shared/lib/error-reporting";

import {
  leadRequestSchema,
  type LeadRequest,
  type LeadResponse,
} from "../model/lead-request";
import type { LeadRequestGuard } from "./lead-request-guard";
import { getLeadRequestGuard } from "./lead-request-guard.server";

interface ProcessLeadInput {
  headers: Headers;
  payload: unknown;
}

interface ProcessLeadResult {
  body: LeadResponse;
  headers?: Record<string, string>;
  status: number;
}

function getGateway(): LeadGateway {
  if (serverEnv.CRM_MODE === "webhook" && serverEnv.CRM_WEBHOOK_URL) {
    return createWebhookLeadGateway({ url: serverEnv.CRM_WEBHOOK_URL });
  }

  return mockLeadGateway;
}

function getClientKey(headers: Headers) {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

async function fingerprint(request: LeadRequest) {
  const bytes = new TextEncoder().encode(JSON.stringify(request));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function getConfigurationLabels(configuration: Configuration) {
  const entries = Object.entries(configuration) as Array<
    [keyof Configuration, Configuration[keyof Configuration]]
  >;

  return Object.fromEntries(
    entries.map(([group, value]) => {
      const option = configurationOptions[group].find(
        (candidate) => candidate.value === value,
      );
      return [group, option?.label ?? value];
    }),
  );
}

function getFieldErrors(
  issues: Array<{ message: string; path: PropertyKey[] }>,
) {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of issues) {
    const path = issue.path
      .filter((part) => typeof part === "string")
      .join(".");
    const field = path.startsWith("contact.")
      ? path.slice("contact.".length)
      : path;

    fieldErrors[field] = [...(fieldErrors[field] ?? []), issue.message];
  }

  return fieldErrors;
}

function successResponse(
  estimateId: string,
  leadId = crypto.randomUUID(),
): LeadResponse {
  return {
    acceptedAt: new Date().toISOString(),
    estimateId,
    leadId,
    ok: true,
  };
}

async function releaseRequestClaim(
  guard: LeadRequestGuard,
  idempotencyKey: string,
  requestFingerprint: string,
  boundary: string,
) {
  try {
    await guard.release(idempotencyKey, requestFingerprint);
  } catch (error) {
    errorReporter.capture(error, {
      boundary,
      crmMode: serverEnv.CRM_MODE,
    });
  }
}

export async function processLeadRequest({
  headers,
  payload,
}: ProcessLeadInput): Promise<ProcessLeadResult> {
  const parsed = leadRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      body: {
        code: "invalid_request",
        fieldErrors: getFieldErrors(parsed.error.issues),
        message: "Проверьте отмеченные поля и отправьте заявку ещё раз.",
        ok: false,
        retryable: false,
      },
      status: 422,
    };
  }

  const request = parsed.data;
  const estimate = calculateEstimate(request.configuration);

  if (request.website) {
    return { body: successResponse(estimate.estimateId), status: 200 };
  }

  const requestFingerprint = await fingerprint(request);
  const guard = getLeadRequestGuard();
  let claimAcquired = false;

  try {
    const claim = await guard.claim(
      request.idempotencyKey,
      requestFingerprint,
    );

    if (claim.status === "conflict") {
      return {
        body: {
          code: "idempotency_conflict",
          message: "Данные заявки изменились. Обновите страницу и повторите.",
          ok: false,
          retryable: false,
        },
        status: 409,
      };
    }

    if (claim.status === "complete") {
      return { body: claim.response, status: 200 };
    }

    if (claim.status === "pending") {
      const response = await guard.waitForCompletion(
        request.idempotencyKey,
        requestFingerprint,
        8_000,
      );

      if (response) {
        return { body: response, status: 200 };
      }

      return {
        body: {
          code: "request_in_progress",
          message: "Заявка уже отправляется. Подождите немного и повторите.",
          ok: false,
          retryable: true,
        },
        headers: { "retry-after": "1" },
        status: 409,
      };
    }

    claimAcquired = true;
  } catch (error) {
    errorReporter.capture(error, {
      boundary: "lead-request-guard-claim",
      crmMode: serverEnv.CRM_MODE,
    });

    return {
      body: {
        code: "crm_unavailable",
        message:
          "Сервис заявки временно недоступен. Данные сохранены в форме — попробуйте ещё раз.",
        ok: false,
        retryable: true,
      },
      status: 503,
    };
  }

  let rateLimit: Awaited<ReturnType<typeof guard.checkRateLimit>>;

  try {
    rateLimit = await guard.checkRateLimit(getClientKey(headers));
  } catch (error) {
    await releaseRequestClaim(
      guard,
      request.idempotencyKey,
      requestFingerprint,
      "lead-request-guard-release-after-rate-limit-error",
    );
    errorReporter.capture(error, {
      boundary: "lead-request-guard-rate-limit",
      crmMode: serverEnv.CRM_MODE,
    });

    return {
      body: {
        code: "crm_unavailable",
        message:
          "Сервис заявки временно недоступен. Данные сохранены в форме — попробуйте ещё раз.",
        ok: false,
        retryable: true,
      },
      status: 503,
    };
  }

  if (!rateLimit.allowed) {
    await releaseRequestClaim(
      guard,
      request.idempotencyKey,
      requestFingerprint,
      "lead-request-guard-release-after-rate-limit",
    );

    return {
      body: {
        code: "rate_limited",
        message:
          "Слишком много попыток. Подождите несколько минут и повторите.",
        ok: false,
        retryable: true,
      },
      headers: {
        "retry-after": String(rateLimit.retryAfterSeconds),
      },
      status: 429,
    };
  }

  try {
    const receipt = await getGateway().submit(
      {
        attribution: Object.fromEntries(
          Object.entries(request.attribution).filter(
            (entry): entry is [string, string] =>
              typeof entry[1] === "string",
          ),
        ),
        configuration: {
          ...request.configuration,
          ...Object.fromEntries(
            Object.entries(getConfigurationLabels(request.configuration)).map(
              ([key, value]) => [`${key}Label`, value],
            ),
          ),
        },
        contact: request.contact,
        context: request.context,
        estimate,
      },
      {
        idempotencyKey: request.idempotencyKey,
      },
    );
    const response: LeadResponse = {
      acceptedAt: receipt.acceptedAt,
      estimateId: estimate.estimateId,
      leadId: receipt.id,
      ok: true,
    };

    try {
      await guard.complete(
        request.idempotencyKey,
        requestFingerprint,
        response,
      );
    } catch (error) {
      errorReporter.capture(error, {
        boundary: "lead-request-guard-complete",
        crmMode: serverEnv.CRM_MODE,
      });
    }

    return { body: response, status: 201 };
  } catch (error) {
    if (claimAcquired) {
      await releaseRequestClaim(
        guard,
        request.idempotencyKey,
        requestFingerprint,
        "lead-request-guard-release-after-gateway-error",
      );
    }
    errorReporter.capture(error, {
      boundary: "lead-gateway",
      crmMode: serverEnv.CRM_MODE,
    });

    return {
      body: {
        code: "crm_unavailable",
        message:
          "Не удалось связаться с менеджером. Данные сохранены в форме — попробуйте ещё раз или напишите на hello@forma.example.",
        ok: false,
        retryable: true,
      },
      status: 503,
    };
  }
}
