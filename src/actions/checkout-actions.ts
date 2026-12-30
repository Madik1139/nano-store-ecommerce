"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { toSafeErrorMessage, ValidationError } from "@/lib/errors";
import {
  getCheckoutService,
  type CreatedOrderResultDTO,
} from "@/lib/services/checkout-service";
import { createOrderSchema, type CreateOrderInput } from "@/lib/validations/checkout";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function createOrderAction(
  rawInput: CreateOrderInput
): Promise<ActionResult<CreatedOrderResultDTO>> {
  try {
    const parsed = createOrderSchema.safeParse(rawInput);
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

    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}
