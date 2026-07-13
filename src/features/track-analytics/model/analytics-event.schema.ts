import { z } from "zod";

import { analyticsEventNames } from "./analytics-event";

export const analyticsEventSchema = z.object({
  name: z.enum(analyticsEventNames),
  eventVersion: z.literal(1),
  properties: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean()]),
  ),
});
