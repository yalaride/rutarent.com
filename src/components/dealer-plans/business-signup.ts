import { isValidPhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js/min";
import { z } from "zod";

export const businessSignupFields = [
  "firstName",
  "lastName",
  "companyName",
  "whatsappPhone",
  "email",
  "acceptedTerms",
] as const;

export type BusinessSignupField = (typeof businessSignupFields)[number];

const whatsappPhone = z
  .string()
  .trim()
  .superRefine((value, context) => {
    const phone = parsePhoneNumberFromString(value);
    if (!phone || !isValidPhoneNumber(phone.number)) {
      context.addIssue({ code: "custom", message: "Invalid WhatsApp number" });
    }
  })
  .transform((value) => parsePhoneNumberFromString(value)!.number);

export const businessSignupSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  companyName: z.string().trim().max(160),
  whatsappPhone,
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  acceptedTerms: z.literal(true),
});

export type BusinessSignupInput = z.input<typeof businessSignupSchema>;
export type BusinessSignupRequest = z.output<typeof businessSignupSchema>;

export function parseBusinessSignup(
  raw: Omit<BusinessSignupInput, "acceptedTerms"> & { acceptedTerms: boolean },
):
  | { ok: true; value: BusinessSignupRequest }
  | { ok: false; field: BusinessSignupField } {
  const parsed = businessSignupSchema.safeParse(raw);
  if (!parsed.success) {
    const failed = new Set(parsed.error.issues.map((issue) => issue.path[0]));
    const field = businessSignupFields.find((name) => failed.has(name));
    return { ok: false, field: field ?? "firstName" };
  }

  return { ok: true, value: parsed.data };
}
