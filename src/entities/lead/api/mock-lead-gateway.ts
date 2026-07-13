import "server-only";

import type { LeadGateway } from "./lead-gateway";

export const mockLeadGateway: LeadGateway = {
  async submit() {
    return {
      id: crypto.randomUUID(),
      acceptedAt: new Date().toISOString(),
    };
  },
};
