import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NANO STORE — Butik Pakaian Anak Perempuan 5–12 Tahun",
    template: "%s | NANO STORE",
  },
  description:
    "Koleksi pakaian anak perempuan usia 5–12 tahun yang adem, rapi, dan nyaman dipakai harian maupun acara spesial. Pengiriman dari Bekasi ke seluruh Indonesia.",
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "NANO STORE",
    title: "NANO STORE — Butik Pakaian Anak Perempuan 5–12 Tahun",
    description:
      "Koleksi pakaian anak perempuan usia 5–12 tahun yang adem, rapi, dan nyaman dipakai harian maupun acara spesial.",
    url: siteUrl,
    images: [{ url: "/images/hero-banner.jpg", alt: "Koleksi Pakaian Anak NANO STORE" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NANO STORE — Butik Pakaian Anak Perempuan 5–12 Tahun",
    description:
      "Koleksi pakaian anak perempuan usia 5–12 tahun yang adem, rapi, dan nyaman dipakai harian maupun acara spesial.",
    images: ["/images/hero-banner.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8FBFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#F8FBFF] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
