import type {
  LeadRequest,
  LeadResponse,
} from "../model/lead-request";

const errorCodes = new Set([
  "invalid_request",
  "idempotency_conflict",
  "request_in_progress",
  "rate_limited",
  "crm_unavailable",
]);

function parseLeadResponse(payload: unknown): LeadResponse | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const response = payload as Record<string, unknown>;

  if (
    response.ok === true &&
    typeof response.acceptedAt === "string" &&
    typeof response.estimateId === "string" &&
    typeof response.leadId === "string"
  ) {
    return {
      acceptedAt: response.acceptedAt,
      estimateId: response.estimateId,
      leadId: response.leadId,
      ok: true,
    };
  }

  if (
    response.ok === false &&
    typeof response.code === "string" &&
    errorCodes.has(response.code) &&
    typeof response.message === "string" &&
    typeof response.retryable === "boolean"
  ) {
    const fieldErrors =
      response.fieldErrors &&
      typeof response.fieldErrors === "object"
        ? (response.fieldErrors as Record<string, string[]>)
        : undefined;

    return {
      code: response.code as Extract<
        LeadResponse,
        { ok: false }
      >["code"],
      fieldErrors,
      message: response.message,
      ok: false,
      retryable: response.retryable,
    };
  }

  return null;
}

export async function submitLead(
  request: LeadRequest,
): Promise<LeadResponse> {
  const response = await fetch("/api/leads", {
    body: JSON.stringify(request),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const payload = await response.json().catch(() => null);
  const parsed = parseLeadResponse(payload);

  if (!parsed) {
    return {
      code: "crm_unavailable",
      message:
        "Ответ сервера не удалось прочитать. Попробуйте отправить заявку ещё раз.",
      ok: false,
      retryable: true,
    };
  }

  return parsed;
}
