import type { MetadataRoute } from "next";
import { catalogRepository } from "@/lib/repositories/catalog-repository";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/katalog`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/lacak`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  try {
    const [categories, products] = await Promise.all([
      catalogRepository.getCategories(),
      catalogRepository.getActiveProducts(),
    ]);

    const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
      url: `${siteUrl}/katalog?category=${encodeURIComponent(category.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${siteUrl}/produk/${encodeURIComponent(product.slug)}`,
      lastModified: new Date(product.createdAt),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticEntries, ...categoryEntries, ...productEntries];
  } catch (error) {
    console.warn("[SITEMAP] Falling back to static entries:", error);
    return staticEntries;
  }
}
