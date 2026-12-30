"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { toSafeErrorMessage, ValidationError } from "@/lib/errors";
import type { SavedAddressDTO } from "@/lib/repositories/address-repository";
import { accountService } from "@/lib/services/account-service";
import { addressInputSchema, type AddressInput } from "@/lib/validations/account";

export type AccountActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function saveAddressAction(
  rawInput: AddressInput
): Promise<AccountActionResult<SavedAddressDTO>> {
  try {
    const actor = await requireAuth();
    const parsed = addressInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Data alamat tidak valid."
      );
    }

    const saved = await accountService.saveAddress(actor, parsed.data);
    revalidatePath("/akun");
    revalidatePath("/checkout");
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function deleteAddressAction(
  addressId: string
): Promise<AccountActionResult<{ deleted: true }>> {
  try {
    const actor = await requireAuth();
    const trimmed = addressId.trim();
    if (!trimmed) {
      throw new ValidationError("ID alamat tidak valid.");
    }

    await accountService.deleteAddress(actor, trimmed);
    revalidatePath("/akun");
    revalidatePath("/checkout");
    return { ok: true, data: { deleted: true } };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<AccountActionResult<{ updated: true }>> {
  try {
    const actor = await requireAuth();
    const trimmed = addressId.trim();
    if (!trimmed) {
      throw new ValidationError("ID alamat tidak valid.");
    }

    await accountService.setDefaultAddress(actor, trimmed);
    revalidatePath("/akun");
    revalidatePath("/checkout");
    return { ok: true, data: { updated: true } };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}
