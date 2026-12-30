import type { Metadata } from "next";
import { STORE_DEFAULTS } from "@/lib/constants";
import type { ProductDTO } from "@/lib/domain/types";
import { formatIDR } from "@/lib/format";

export const DEFAULT_SITE_URL = "https://nano-store-ecommerce.vercel.app";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configured) {
    return DEFAULT_SITE_URL;
  }
  return configured.replace(/\/+$/, "");
}

export function toAbsoluteUrl(pathOrUrl: string, siteUrl: string = getSiteUrl()): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) {
    return `${siteUrl}/logo.png`;
  }
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${siteUrl}${normalizedPath}`;
}

export function buildProductMetadata(
  product: ProductDTO,
  siteUrl: string = getSiteUrl()
): Metadata {
  const primaryImage =
    product.images.find((img) => img.isPrimary) ?? product.images[0] ?? null;
  const imageUrl = primaryImage
    ? toAbsoluteUrl(primaryImage.url, siteUrl)
    : toAbsoluteUrl("/logo.png", siteUrl);
  const priceText = formatIDR(product.basePrice);
  const shortDesc = product.description.trim();
  const description =
    shortDesc.length > 140
      ? `${shortDesc.slice(0, 137).trimEnd()}... (${priceText})`
      : `${shortDesc} — ${priceText}`;
  const canonicalUrl = `${siteUrl}/produk/${encodeURIComponent(product.slug)}`;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: STORE_DEFAULTS.STORE_NAME,
      title: `${product.name} · ${priceText}`,
      description,
      url: canonicalUrl,
      images: [
        {
          url: imageUrl,
          alt: primaryImage?.alt || product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} · ${priceText}`,
      description,
      images: [imageUrl],
    },
  };
}
