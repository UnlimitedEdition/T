import { z } from "zod";

const MIN_DIMENSION = 50;
const MAX_DIMENSION = 5000;

export const modelTypeSchema = z.enum(["single", "double", "3d_letters"]);
export const ledTypeSchema = z.enum(["5V", "220V"]);

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Unesite ime i prezime").max(120),
  email: z.string().trim().email("Neispravan email"),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9+\s()/-]*$/, "Samo brojevi i znakovi +()-/")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(5, "Poruka je prekratka").max(2000),
});
export type ContactFormValues = z.infer<typeof contactSchema>;

export const inquirySchema = z.object({
  customer_name: z.string().trim().min(2, "Ime je obavezno").max(120),
  customer_email: z.string().trim().email("Neispravan email"),
  customer_phone: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});
export type InquiryFormValues = z.infer<typeof inquirySchema>;

export const reviewSchema = z.object({
  customer_name: z.string().trim().min(2, "Ime je obavezno").max(120),
  rating: z.number().int().min(1, "Izaberite ocenu").max(5),
  comment: z.string().trim().min(5, "Komentar je prekratak").max(2000),
});
export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const configuratorSchema = z.object({
  width: z.number().int().min(MIN_DIMENSION).max(MAX_DIMENSION),
  height: z.number().int().min(MIN_DIMENSION).max(MAX_DIMENSION),
  materialId: z.number().int().positive(),
  model: modelTypeSchema,
  ledLighting: z.boolean(),
  ledType: ledTypeSchema,
});
export type ConfiguratorValues = z.infer<typeof configuratorSchema>;
