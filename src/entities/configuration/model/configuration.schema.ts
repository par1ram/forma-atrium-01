import { z } from "zod";

import {
  facadeOptions,
  glazingOptions,
  packageOptions,
} from "./configuration";

export const facadeSchema = z.enum(facadeOptions);
export const glazingSchema = z.enum(glazingOptions);
export const packageSchema = z.enum(packageOptions);

export const configurationSchema = z.object({
  facade: facadeSchema,
  glazing: glazingSchema,
  package: packageSchema,
});
