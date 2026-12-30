import { describe, expect, it, vi } from "vitest";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/repositories/mock-data";

vi.mock("@/lib/repositories/catalog-repository", () => ({
  catalogRepository: {
    getCategories: vi.fn(async () => MOCK_CATEGORIES),
    getActiveProducts: vi.fn(async () => MOCK_PRODUCTS),
  },
}));

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SEO routes (robots.ts & sitemap.ts)", () => {
  it("disallows private routes in robots.txt and references sitemap.xml", () => {
    const result = robots();
    expect(result.sitemap).toMatch(/\/sitemap\.xml$/);
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    expect(rules?.disallow).toEqual(
      expect.arrayContaining(["/admin/", "/api/", "/checkout", "/pesanan/", "/akun"])
    );
  });

  it("includes storefront, categories, and active product URLs in sitemap", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    const firstProduct = MOCK_PRODUCTS[0]!;
    const firstCategory = MOCK_CATEGORIES[0]!;
    expect(urls.some((u) => u.endsWith("/katalog"))).toBe(true);
    expect(urls.some((u) => u.includes(`/produk/${firstProduct.slug}`))).toBe(true);
    expect(urls.some((u) => u.includes(`category=${firstCategory.slug}`))).toBe(true);
  });
});
