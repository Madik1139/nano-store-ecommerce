"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { BannerDTO } from "@/lib/domain/types";
import { toSafeErrorMessage, ValidationError } from "@/lib/errors";
import type {
  AdminBankAccountDTO,
  AdminCategoryDTO,
} from "@/lib/repositories/admin-content-repository";
import type { FullStoreSettings } from "@/lib/repositories/store-settings-repository";
import { adminContentService } from "@/lib/services/admin-content-service";
import {
  updateStoreSettingsSchema,
  upsertBankAccountSchema,
  upsertBannerSchema,
  upsertCategorySchema,
  type UpdateStoreSettingsInput,
  type UpsertBankAccountInput,
  type UpsertBannerInput,
  type UpsertCategoryInput,
} from "@/lib/validations/admin";
import type { AdminActionResult } from "@/actions/admin-order-actions";

function revalidateStorefrontShell() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/checkout");
  revalidatePath("/sitemap.xml");
}

export async function upsertCategoryAction(
  rawInput: UpsertCategoryInput
): Promise<AdminActionResult<AdminCategoryDTO>> {
  try {
    await requireAdmin();
    const parsed = upsertCategorySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Data kategori tidak valid.");
    }

    const saved = await adminContentService.upsertCategory(parsed.data);
    revalidateStorefrontShell();
    revalidatePath("/admin/kategori");
    revalidatePath("/admin/produk");
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function deleteCategoryAction(rawInput: {
  id: string;
}): Promise<AdminActionResult<{ deleted: true }>> {
  try {
    await requireAdmin();
    const id = rawInput.id?.trim();
    if (!id) {
      throw new ValidationError("ID kategori tidak valid.");
    }

    await adminContentService.deleteCategory(id);
    revalidateStorefrontShell();
    revalidatePath("/admin/kategori");
    revalidatePath("/admin/produk");
    return { ok: true, data: { deleted: true } };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function upsertBannerAction(
  rawInput: UpsertBannerInput
): Promise<AdminActionResult<BannerDTO>> {
  try {
    await requireAdmin();
    const parsed = upsertBannerSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Data banner tidak valid.");
    }

    const saved = await adminContentService.upsertBanner(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/banner");
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function deleteBannerAction(rawInput: {
  id: string;
}): Promise<AdminActionResult<{ deleted: true }>> {
  try {
    await requireAdmin();
    const id = rawInput.id?.trim();
    if (!id) {
      throw new ValidationError("ID banner tidak valid.");
    }

    await adminContentService.deleteBanner(id);
    revalidatePath("/");
    revalidatePath("/admin/banner");
    return { ok: true, data: { deleted: true } };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function upsertBankAccountAction(
  rawInput: UpsertBankAccountInput
): Promise<AdminActionResult<AdminBankAccountDTO>> {
  try {
    await requireAdmin();
    const parsed = upsertBankAccountSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Data rekening bank tidak valid."
      );
    }

    const saved = await adminContentService.upsertBankAccount(parsed.data);
    revalidatePath("/admin/pengaturan");
    revalidatePath("/pesanan", "layout");
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function deleteBankAccountAction(rawInput: {
  id: string;
}): Promise<AdminActionResult<{ deleted: true }>> {
  try {
    await requireAdmin();
    const id = rawInput.id?.trim();
    if (!id) {
      throw new ValidationError("ID rekening tidak valid.");
    }

    await adminContentService.deleteBankAccount(id);
    revalidatePath("/admin/pengaturan");
    return { ok: true, data: { deleted: true } };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function updateStoreSettingsAction(
  rawInput: UpdateStoreSettingsInput
): Promise<AdminActionResult<FullStoreSettings>> {
  try {
    await requireAdmin();
    const parsed = updateStoreSettingsSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Pengaturan toko tidak valid."
      );
    }

    const saved = await adminContentService.updateSettings(parsed.data);
    revalidateStorefrontShell();
    revalidatePath("/admin/pengaturan");
    revalidatePath("/admin/pesanan");
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}
