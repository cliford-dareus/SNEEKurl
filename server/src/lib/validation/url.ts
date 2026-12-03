import { z } from "zod";

const optionalBackhalf = z.preprocess(
  (val) => (val === "" || val === null ? undefined : val),
  z
    .string()
    .trim()
    .min(3, "Custom backhalf must be at least 3 characters")
    .max(32, "Custom backhalf must be at most 32 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Backhalf can only contain letters, numbers, hyphens, and underscores"
    )
    .optional()
);

const optionalPassword = z.preprocess(
  (val) => (val === "" || val === null ? undefined : val),
  z
    .string()
    .min(4, "Link password must be at least 4 characters")
    .max(64, "Link password must be at most 64 characters")
    .optional()
);

const optionalDate = z.preprocess(
  (val) => (val === "" || val === null ? undefined : val),
  z.coerce.date().optional()
);

const optionalUtm = z.object({
  source: z.string().optional(),
  medium: z.string().optional(),
  campaign: z.string().optional(),
  term: z.string().optional(),
  content: z.string().optional(),
}).optional();

export const createShortSchema = z.object({
  longUrl: z
    .string({ error: "Enter a long URL" })
    .trim()
    .min(1, "Enter a long URL")
    .url({ message: "Please enter a valid URL (include http:// or https://)" })
    .refine(
      (val) => {
        try {
          const u = new URL(val);
          return u.protocol === "http:" || u.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Only http and https URLs are allowed" }
    ),
  backhalf: optionalBackhalf,
  password: optionalPassword,
  expired_in: optionalDate,
  maxClicks: z.number().int().positive().optional(),
  tags: z.array(z.string()).optional(),
  campaign: z.string().optional(),
  utm: optionalUtm,
});

export const editShortSchema = z.object({
  id: z.string().min(1, "Link id is required"),
  longUrl: z.string().trim().url({ message: "Please enter a valid URL" }).optional(),
  shortUrl: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  isShareable: z.boolean().optional(),
  password: z.string().min(4).max(64).optional().nullable(),
  expired_in: optionalDate.nullable(),
  maxClicks: z.number().int().positive().optional().nullable(),
  tags: z.array(z.string()).optional(),
  campaign: z.string().optional().nullable(),
  utm: optionalUtm,
});

export const bulkCreateSchema = z.object({
  urls: z.array(createShortSchema).min(1).max(100),
});

export type CreateShortInput = z.infer<typeof createShortSchema>;
export type EditShortInput = z.infer<typeof editShortSchema>;
export type BulkCreateInput = z.infer<typeof bulkCreateSchema>;
