import { describe, expect, it } from "vitest";
import { MOCK_PRODUCTS } from "@/lib/repositories/mock-data";
import { buildProductMetadata, toAbsoluteUrl } from "@/lib/seo";

describe("seo helpers", () => {
  it("resolves relative paths to absolute site URLs", () => {
    expect(toAbsoluteUrl("/images/a.jpg", "https://nanostore.id")).toBe(
      "https://nanostore.id/images/a.jpg"
    );
    expect(
      toAbsoluteUrl("https://res.cloudinary.com/demo/a.jpg", "https://nanostore.id")
    ).toBe("https://res.cloudinary.com/demo/a.jpg");
  });

  it("builds Open Graph and Twitter metadata for a product", () => {
    const product = MOCK_PRODUCTS[0]!;
    const meta = buildProductMetadata(product, "https://nano-store-ecommerce.vercel.app");

    expect(meta.title).toBe(product.name);
    expect(meta.alternates?.canonical).toBe(
      `https://nano-store-ecommerce.vercel.app/produk/${product.slug}`
    );
    expect(meta.openGraph?.title).toContain("Rp 149.000");
    expect(meta.openGraph?.locale).toBe("id_ID");
    expect(Array.isArray(meta.openGraph?.images)).toBe(true);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });
});
