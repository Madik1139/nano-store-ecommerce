"use client";

import * as React from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";
import type { ProductImageDTO } from "@/lib/domain/types";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ProductGalleryProps {
  productName: string;
  images: ProductImageDTO[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

export function ProductGallery({
  productName,
  images,
  activeIndex,
  onSelectIndex,
}: ProductGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const activeImage = images[activeIndex] ?? images[0];

  if (!activeImage) {
    return (
      <div className="aspect-[3/4] w-full rounded-2xl border border-[#E2E8F0] bg-[#F8FBFF]" />
    );
  }

  return (
    <div className="space-y-3">
      {/* Main 3:4 Image */}
      <div className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FBFF]">
        <Image
          src={activeImage.url}
          alt={activeImage.alt || productName}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="object-cover"
        />

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Perbesar foto produk"
          className="absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white/95 text-[#0F172A] shadow-sm transition-colors hover:border-[#0284C7] hover:text-[#0284C7] cursor-pointer"
        >
          <ZoomIn className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1" role="list" aria-label="Galeri foto produk">
          {images.map((image, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={image.id}
                type="button"
                onClick={() => onSelectIndex(index)}
                aria-label={`Lihat foto ${index + 1}${image.colorName ? ` warna ${image.colorName}` : ""}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "relative aspect-[3/4] w-[72px] shrink-0 overflow-hidden rounded-xl border-2 bg-[#F8FBFF] transition-all cursor-pointer",
                  isActive
                    ? "border-[#0284C7] ring-2 ring-[#38BDF8]/30"
                    : "border-[#E2E8F0] hover:border-[#94A3B8]"
                )}
              >
                <Image
                  src={image.url}
                  alt={image.alt || productName}
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-xl p-4 sm:p-5">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-base">{productName}</DialogTitle>
            <DialogDescription>
              {activeImage.colorName ? `Warna ${activeImage.colorName}` : "Pratinjau detail produk"}
            </DialogDescription>
          </DialogHeader>
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F8FBFF]">
            <Image
              src={activeImage.url}
              alt={activeImage.alt || productName}
              fill
              sizes="(max-width: 767px) 90vw, 560px"
              className="object-cover"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
