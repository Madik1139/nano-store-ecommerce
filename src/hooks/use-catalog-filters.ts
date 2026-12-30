"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CatalogFilterParams, CatalogSortOption } from "@/lib/domain/types";

export interface UseCatalogFiltersResult {
  filters: CatalogFilterParams;
  activeFilterCount: number;
  updateFilter: (patch: Partial<CatalogFilterParams>) => void;
  setSort: (sort: CatalogSortOption) => void;
  clearFilters: () => void;
}

export function useCatalogFilters(initialFilters: CatalogFilterParams): UseCatalogFiltersResult {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo<CatalogFilterParams>(() => {
    const minRaw = searchParams.get("minPrice");
    const maxRaw = searchParams.get("maxPrice");
    const sortRaw = searchParams.get("sort");
    const tagRaw = searchParams.get("tag");

    return {
      q: searchParams.get("q") ?? initialFilters.q ?? undefined,
      category: searchParams.get("category") ?? initialFilters.category ?? undefined,
      age: searchParams.get("age") ?? initialFilters.age ?? undefined,
      color: searchParams.get("color") ?? initialFilters.color ?? undefined,
      minPrice: minRaw ? Number(minRaw) : initialFilters.minPrice,
      maxPrice: maxRaw ? Number(maxRaw) : initialFilters.maxPrice,
      sort: (sortRaw as CatalogSortOption | null) ?? initialFilters.sort ?? "newest",
      tag:
        tagRaw === "new" || tagRaw === "bestseller" || tagRaw === "sale"
          ? tagRaw
          : initialFilters.tag,
    };
  }, [initialFilters, searchParams]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.q) count += 1;
    if (filters.category) count += 1;
    if (filters.age) count += 1;
    if (filters.color) count += 1;
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) count += 1;
    if (filters.tag) count += 1;
    return count;
  }, [filters]);

  const pushParams = useCallback(
    (next: CatalogFilterParams) => {
      const params = new URLSearchParams();
      if (next.q?.trim()) params.set("q", next.q.trim());
      if (next.category) params.set("category", next.category);
      if (next.age) params.set("age", next.age);
      if (next.color) params.set("color", next.color);
      if (typeof next.minPrice === "number") params.set("minPrice", String(next.minPrice));
      if (typeof next.maxPrice === "number") params.set("maxPrice", String(next.maxPrice));
      if (next.tag) params.set("tag", next.tag);
      if (next.sort && next.sort !== "newest") params.set("sort", next.sort);

      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const updateFilter = useCallback(
    (patch: Partial<CatalogFilterParams>) => {
      pushParams({ ...filters, ...patch });
    },
    [filters, pushParams]
  );

  const setSort = useCallback(
    (sort: CatalogSortOption) => {
      pushParams({ ...filters, sort });
    },
    [filters, pushParams]
  );

  const clearFilters = useCallback(() => {
    router.push(pathname, { scroll: false });
  }, [pathname, router]);

  return {
    filters,
    activeFilterCount,
    updateFilter,
    setSort,
    clearFilters,
  };
}
