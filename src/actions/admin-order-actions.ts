"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { toSafeErrorMessage, ValidationError } from "@/lib/errors";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";
import { adminOrderService } from "@/lib/services/admin-order-service";
import {
  approvePaymentSchema,
  cancelOrderSchema,
  completeOrderSchema,
  rejectPaymentSchema,
  shipOrderSchema,
} from "@/lib/validations/admin";

export type AdminActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function revalidateOrderPaths(orderNumber?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin/produk");
  revalidatePath("/katalog");
  revalidatePath("/akun");
  if (orderNumber) {
    revalidatePath(`/pesanan/${orderNumber}`);
    revalidatePath(`/admin/pesanan/${orderNumber}/cetak`);
  }
}

export async function approvePaymentAction(
  rawInput: { orderId: string }
): Promise<AdminActionResult<AdminOrderDetailDTO>> {
  try {
    const admin = await requireAdmin();
    const parsed = approvePaymentSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "ID pesanan tidak valid.");
    }

    const updated = await adminOrderService.approvePayment(parsed.data.orderId, admin.id);
    revalidateOrderPaths(updated.orderNumber);
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function rejectPaymentAction(rawInput: {
  orderId: string;
  rejectionReason: string;
}): Promise<AdminActionResult<AdminOrderDetailDTO>> {
  try {
    const admin = await requireAdmin();
    const parsed = rejectPaymentSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Alasan penolakan tidak valid.");
    }

    const updated = await adminOrderService.rejectPayment(
      parsed.data.orderId,
      admin.id,
      parsed.data.rejectionReason
    );
    revalidateOrderPaths(updated.orderNumber);
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function shipOrderAction(rawInput: {
  orderId: string;
  trackingNumber: string;
}): Promise<AdminActionResult<AdminOrderDetailDTO>> {
  try {
    await requireAdmin();
    const parsed = shipOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Nomor resi tidak valid.");
    }

    const updated = await adminOrderService.shipOrder(
      parsed.data.orderId,
      parsed.data.trackingNumber
    );
    revalidateOrderPaths(updated.orderNumber);
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function completeOrderAction(rawInput: {
  orderId: string;
}): Promise<AdminActionResult<AdminOrderDetailDTO>> {
  try {
    await requireAdmin();
    const parsed = completeOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "ID pesanan tidak valid.");
    }

    const updated = await adminOrderService.completeOrder(parsed.data.orderId);
    revalidateOrderPaths(updated.orderNumber);
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function cancelOrderAction(rawInput: {
  orderId: string;
}): Promise<AdminActionResult<AdminOrderDetailDTO>> {
  try {
    await requireAdmin();
    const parsed = cancelOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "ID pesanan tidak valid.");
    }

    const updated = await adminOrderService.cancelOrder(parsed.data.orderId);
    revalidateOrderPaths(updated.orderNumber);
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}
