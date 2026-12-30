import { okJson, toHttpErrorResponse } from "@/lib/http";
import { getOrderService } from "@/lib/services/order-service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const result = await getOrderService().handleMidtransWebhook(
      rawBody,
      request.headers
    );
    return okJson(result, 200);
  } catch (error) {
    return toHttpErrorResponse(error);
  }
}
