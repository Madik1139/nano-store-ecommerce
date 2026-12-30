"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { ProductDTO, ProductVariantDTO } from "@/lib/domain/types";
import { toSafeErrorMessage, ValidationError } from "@/lib/errors";
import type {
  DeleteProductResult,
  SizeChartTemplateDTO,
} from "@/lib/repositories/admin-catalog-repository";
import { adminProductService } from "@/lib/services/admin-product-service";
import {
  updateVariantStockSchema,
  upsertProductSchema,
  upsertSizeChartTemplateSchema,
  type UpsertProductInput,
  type UpsertSizeChartTemplateInput,
} from "@/lib/validations/admin";
import type { AdminActionResult } from "@/actions/admin-order-actions";

function revalidateCatalogPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/produk");
  if (slug) {
    revalidatePath(`/produk/${slug}`);
  }
}

export async function updateVariantStockAction(rawInput: {
  variantId: string;
  stock: number;
}): Promise<AdminActionResult<ProductVariantDTO>> {
  try {
    await requireAdmin();
    const parsed = updateVariantStockSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Nilai stok tidak valid.");
    }

    const updated = await adminProductService.updateVariantStock(
      parsed.data.variantId,
      parsed.data.stock
    );
    revalidateCatalogPaths();
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function upsertProductAction(
  rawInput: UpsertProductInput
): Promise<AdminActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const parsed = upsertProductSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Data produk tidak valid.");
    }

    const saved = await adminProductService.upsertProduct(parsed.data);
    revalidateCatalogPaths(saved.slug);
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function toggleProductActiveAction(rawInput: {
  id: string;
  isActive: boolean;
}): Promise<AdminActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const id = rawInput.id?.trim();
    if (!id) {
      throw new ValidationError("ID produk tidak valid.");
    }

    const updated = await adminProductService.setProductActive(id, Boolean(rawInput.isActive));
    revalidateCatalogPaths(updated.slug);
    return { ok: true, data: updated };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function deleteProductAction(rawInput: {
  id: string;
}): Promise<AdminActionResult<DeleteProductResult>> {
  try {
    await requireAdmin();
    const id = rawInput.id?.trim();
    if (!id) {
      throw new ValidationError("ID produk tidak valid.");
    }

    const result = await adminProductService.deleteProduct(id);
    revalidateCatalogPaths();
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function upsertSizeChartTemplateAction(
  rawInput: UpsertSizeChartTemplateInput
): Promise<AdminActionResult<SizeChartTemplateDTO>> {
  try {
    await requireAdmin();
    const parsed = upsertSizeChartTemplateSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Data template Size Chart tidak valid."
      );
    }

    const saved = await adminProductService.upsertSizeChartTemplate(parsed.data);
    revalidatePath("/admin/produk");
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}

export async function deleteSizeChartTemplateAction(rawInput: {
  id: string;
}): Promise<AdminActionResult<{ deleted: true }>> {
  try {
    await requireAdmin();
    const id = rawInput.id?.trim();
    if (!id) {
      throw new ValidationError("ID template tidak valid.");
    }

    await adminProductService.deleteSizeChartTemplate(id);
    revalidatePath("/admin/produk");
    return { ok: true, data: { deleted: true } };
  } catch (error) {
    return { ok: false, error: toSafeErrorMessage(error) };
  }
}
