import { describe, expect, it } from "vitest";
import { parseCatalogSearchParams } from "@/lib/validations/catalog";

describe("catalog validation schema", () => {
  it("parses valid filter params and flattens array values", () => {
    const parsed = parseCatalogSearchParams({
      q: "  dress katun ",
      category: ["dress", "atasan"],
      minPrice: "100000",
      maxPrice: "180000",
      sort: "price_asc",
      tag: "new",
    });

    expect(parsed).toEqual({
      q: "dress katun",
      category: "dress",
      age: undefined,
      color: undefined,
      minPrice: 100000,
      maxPrice: 180000,
      audience: undefined,
      sort: "price_asc",
      tag: "new",
    });
  });

  it("falls back to safe defaults on invalid sort or tag", () => {
    const parsed = parseCatalogSearchParams({
      sort: "invalid_sort",
      minPrice: "-500",
    });

    expect(parsed).toEqual({ sort: "newest" });
  });
});
