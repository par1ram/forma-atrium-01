import "server-only";

import {
  leadSubmissionSchema,
  type LeadReceipt,
} from "../model/lead";
import type { LeadGateway } from "./lead-gateway";

interface WebhookLeadGatewayOptions {
  url: string;
}

export function createWebhookLeadGateway({
  url,
}: WebhookLeadGatewayOptions): LeadGateway {
  return {
    async submit(submission, context) {
      const response = await fetch(url, {
        body: JSON.stringify(leadSubmissionSchema.parse(submission)),
        headers: {
          "content-type": "application/json",
          "idempotency-key": context.idempotencyKey,
        },
        method: "POST",
        signal: AbortSignal.timeout(8_000),
      });

      if (!response.ok) {
        throw new Error(`CRM webhook failed with status ${response.status}`);
      }

      const body = (await response.json().catch(() => null)) as {
        id?: unknown;
      } | null;

      return {
        acceptedAt: new Date().toISOString(),
        id:
          typeof body?.id === "string" && body.id
            ? body.id
            : crypto.randomUUID(),
      } satisfies LeadReceipt;
    },
  };
}
