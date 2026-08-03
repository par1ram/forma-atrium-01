import "server-only";

import type { Configuration } from "@/entities/configuration";
import { calculateEstimate } from "@/entities/estimate";
import {
  createWebhookLeadGateway,
  mockLeadGateway,
  type LeadGateway,
} from "@/entities/lead/server";
import { serverEnv } from "@/shared/config/env";
import {
  defaultSiteLocale,
  isSiteLocale,
  type SiteLocale,
} from "@/shared/config/i18n";
import { getDictionary } from "@/shared/config/i18n/server";
import { errorReporter } from "@/shared/lib/error-reporting";

import {
  leadRequestSchema,
  type LeadRequest,
  type LeadResponse,
} from "../model/lead-request";
import { localizeLeadIssues } from "../model/localize-lead-issues";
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

function getConfigurationLabels(
  configuration: Configuration,
  locale: SiteLocale,
) {
  const options = getDictionary(locale).configurator.options;

  return {
    facade: options.facade[configuration.facade].label,
    glazing: options.glazing[configuration.glazing].label,
    package: options.package[configuration.package].label,
  };
}

function readRequestLocale(payload: unknown): SiteLocale {
  if (payload && typeof payload === "object") {
    const locale = (payload as Record<string, unknown>).locale;
    if (isSiteLocale(locale)) {
      return locale;
    }
  }

  return defaultSiteLocale;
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
  const requestedLocale = readRequestLocale(payload);
  const dictionary = getDictionary(requestedLocale);
  const parsed = leadRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      body: {
        code: "invalid_request",
        fieldErrors: localizeLeadIssues(
          parsed.error.issues,
          dictionary.validation,
        ),
        message: dictionary.api.invalidRequest,
        ok: false,
        retryable: false,
      },
      status: 422,
    };
  }

  const request = parsed.data;
  const requestDictionary = getDictionary(request.locale);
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
          message: requestDictionary.api.idempotencyConflict,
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
          message: requestDictionary.api.requestInProgress,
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
        message: requestDictionary.api.temporarilyUnavailable,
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
        message: requestDictionary.api.temporarilyUnavailable,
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
        message: requestDictionary.api.rateLimited,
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
            Object.entries(
              getConfigurationLabels(
                request.configuration,
                request.locale,
              ),
            ).map(
              ([key, value]) => [`${key}Label`, value],
            ),
          ),
        },
        contact: request.contact,
        context: { ...request.context, locale: request.locale },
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
        message: requestDictionary.api.managerUnavailable,
        ok: false,
        retryable: true,
      },
      status: 503,
    };
  }
}
