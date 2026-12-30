import { UnauthorizedError } from "@/lib/errors";
import { okJson, toHttpErrorResponse } from "@/lib/http";
import { expireStaleOrders } from "@/lib/orders/expire";
import { verifyCronBearerToken } from "@/lib/security/cron-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!verifyCronBearerToken(authHeader)) {
      throw new UnauthorizedError("Token cron tidak valid.");
    }

    const result = await expireStaleOrders();
    return okJson({
      ...result,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    return toHttpErrorResponse(error);
  }
}
