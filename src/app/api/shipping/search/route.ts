import { ValidationError } from "@/lib/errors";
import { okJson, toHttpErrorResponse } from "@/lib/http";
import { getShippingService } from "@/lib/services/shipping-service";
import { shippingSearchQuerySchema } from "@/lib/validations/shipping";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = shippingSearchQuerySchema.safeParse({
      q: searchParams.get("q") ?? "",
    });

    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Kata kunci pencarian tidak valid."
      );
    }

    const result = await getShippingService().searchAreas(parsed.data.q);
    return okJson(result);
  } catch (error) {
    return toHttpErrorResponse(error);
  }
}
