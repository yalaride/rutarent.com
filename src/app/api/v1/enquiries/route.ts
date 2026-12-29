import { enquirySchema } from "@/domain/enquiries/schema";
import { jsonError, runRoute, zodFieldErrors } from "@/server/http/envelope";

export async function POST(request: Request) {
  return runRoute(async () => {
    const payload = await request.json().catch(() => null);
    const parsed = enquirySchema.safeParse(payload);

    if (!parsed.success) {
      return jsonError(400, "VALIDATION_ERROR", "Enquiry payload is invalid.", zodFieldErrors(parsed.error));
    }

    return jsonError(
      501,
      "NOT_IMPLEMENTED",
      "The backend does not currently provide a public enquiry endpoint.",
    );
  });
}
