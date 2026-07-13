import type { LeadReceipt, LeadSubmission } from "../model/lead";

export interface LeadGateway {
  submit(
    lead: LeadSubmission,
    context: { idempotencyKey: string },
  ): Promise<LeadReceipt>;
}
