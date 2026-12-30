import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BannerDTO } from "@/lib/domain/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface HeroBannerProps {
  banner: BannerDTO;
}

export function HeroBanner({ banner }: HeroBannerProps) {
  return (
    <section aria-label="Sorotan koleksi utama" className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
        <div className="grid grid-cols-1 items-center lg:grid-cols-12">
          {/* Editorial Copy */}
          <div className="order-2 flex flex-col justify-center p-6 sm:p-8 lg:order-1 lg:col-span-6 lg:p-12">
            <div>
              <Badge variant="softPink" className="px-3 py-1 text-xs">
                {banner.eyebrow}
              </Badge>
            </div>

            <h1 className="mt-4 font-heading text-[28px] font-bold leading-[1.15] tracking-tight text-[#0F172A] sm:text-4xl lg:text-[44px]">
              {banner.title}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-[1.6] text-[#64748B] sm:text-[15px]">
              {banner.subtitle}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild variant="primary" size="lg">
                <Link href={banner.ctaUrl}>
                  <span>{banner.ctaText}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </Button>

              {banner.secondaryCtaText && banner.secondaryCtaUrl && (
                <Button asChild variant="outline" size="lg">
                  <Link href={banner.secondaryCtaUrl}>{banner.secondaryCtaText}</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Photography */}
          <div className="order-1 relative aspect-[16/10] w-full bg-[#F8FBFF] sm:aspect-[16/9] lg:order-2 lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[420px]">
            <Image
              src={banner.desktopImageUrl}
              alt={banner.title}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-[72%_20%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
