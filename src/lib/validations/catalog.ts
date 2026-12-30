import { z } from "zod";
import { AUDIENCES } from "@/lib/constants";

const optionalPositiveInt = z.preprocess((value) => {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : undefined;
}, z.number().int().nonnegative().optional());

export const catalogFilterSchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  age: z.string().trim().max(40).optional(),
  color: z.string().trim().max(60).optional(),
  minPrice: optionalPositiveInt,
  maxPrice: optionalPositiveInt,
  audience: z.enum([AUDIENCES.KIDS_GIRL, AUDIENCES.WOMEN_ADULT]).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "bestseller"]).optional().default("newest"),
  tag: z.enum(["new", "bestseller", "sale"]).optional(),
});

export type ValidatedCatalogFilters = z.infer<typeof catalogFilterSchema>;

export function parseCatalogSearchParams(
  raw: Record<string, string | string[] | undefined>
): ValidatedCatalogFilters {
  const flattened: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(raw)) {
    flattened[key] = Array.isArray(value) ? value[0] : value;
  }
  const result = catalogFilterSchema.safeParse(flattened);
  if (!result.success) {
    return { sort: "newest" };
  }
  return result.data;
}
