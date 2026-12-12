import { z } from "zod";

/** What the browser sends about where the visitor came from (see src/components/site/Tracking.tsx). */
const short = (max: number) => z.string().trim().max(max).optional();

export const clientAttributionSchema = z
  .object({
    utmSource: short(200),
    utmMedium: short(200),
    utmCampaign: short(300),
    utmTerm: short(300),
    utmContent: short(300),
    gclid: short(500),
    fbclid: short(500),
    fbp: short(200),
    fbc: short(500),
    landingPage: short(1000),
    referrer: short(1000),
    firstTouch: z.record(z.string().max(40), z.string().max(1000)).optional(),
  })
  .partial()
  .optional();

export type ClientAttribution = z.infer<typeof clientAttributionSchema>;
