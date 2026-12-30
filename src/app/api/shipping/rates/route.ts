import { ValidationError } from "@/lib/errors";
import { okJson, toHttpErrorResponse } from "@/lib/http";
import { getShippingService } from "@/lib/services/shipping-service";
import { shippingRatesRequestSchema } from "@/lib/validations/shipping";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      throw new ValidationError("Format permintaan ongkir tidak valid.");
    }

    const parsed = shippingRatesRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Data cek ongkir tidak valid."
      );
    }

    const result = await getShippingService().getRates(parsed.data);
    return okJson(result);
  } catch (error) {
    return toHttpErrorResponse(error);
  }
}
