import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { ValidationError } from "@/lib/errors";
import { okJson, toHttpErrorResponse } from "@/lib/http";
import { getCheckoutService } from "@/lib/services/checkout-service";
import { createOrderSchema } from "@/lib/validations/checkout";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      throw new ValidationError("Format data checkout tidak valid.");
    }

    const parsed = createOrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Data checkout belum lengkap atau tidak valid."
      );
    }

    const session = await auth();
    const actor =
      session?.user?.id && session.user.email
        ? {
            id: session.user.id,
            name: session.user.name ?? "",
            email: session.user.email,
          }
        : null;

    const result = await getCheckoutService().createOrder(parsed.data, actor);

    revalidatePath("/katalog");
    revalidatePath("/akun");
    revalidatePath("/admin");
    revalidatePath("/admin/pesanan");

    return okJson(result, 201);
  } catch (error) {
    return toHttpErrorResponse(error);
  }
}
