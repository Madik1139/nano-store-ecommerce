"use server";

import { revalidatePath } from "next/cache";
import { toSafeErrorMessage, ValidationError } from "@/lib/errors";
import {
  getOrderService,
  type OrderPaymentPageDTO,
  type TrackOrderResultDTO,
} from "@/lib/services/order-service";
import {
  submitPaymentProofSchema,
  trackOrderSchema,
  type SubmitPaymentProofInput,
  type TrackOrderInput,
} from "@/lib/validations/order";

export type OrderActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function submitPaymentProofAction(
  rawInput: SubmitPaymentProofInput
): Promise<OrderActionResult<OrderPaymentPageDTO>> {
  try {
    const parsed = submitPaymentProofSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Data bukti pembayaran tidak valid."
      );
    }

    const updated = await getOrderService().submitPaymentProof(parsed.data);

    revalidatePath(`/pesanan/${updated.orderNumber}`);
    revalidatePath("/akun");
    revalidatePath("/admin/pesanan");

    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function trackOrderAction(
  rawInput: TrackOrderInput
): Promise<OrderActionResult<TrackOrderResultDTO>> {
  try {
    const parsed = trackOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Lengkapi nomor pesanan dan nomor WhatsApp."
      );
    }

    const order = await getOrderService().trackOrder(parsed.data);
    return { ok: true, data: order };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}
