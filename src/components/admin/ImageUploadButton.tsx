"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

const ALLOWED_MIME_SET = new Set<string>(UPLOAD_LIMITS.ALLOWED_MIME_TYPES);

export interface ImageUploadButtonProps {
  folder: "products" | "banners";
  label?: string;
  onUploaded: (url: string, filename: string) => void;
  onError?: (message: string) => void;
  className?: string;
}

export function ImageUploadButton({
  folder,
  label = "Unggah Gambar",
  onUploaded,
  onError,
  className,
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_MIME_SET.has(file.type)) {
      onError?.("Format file harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES) {
      onError?.("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { url?: string };
        error?: { message?: string };
      };

      if (!response.ok || !payload.ok || !payload.data?.url) {
        throw new Error(
          payload.error?.message ?? "Gagal mengunggah gambar ke penyimpanan."
        );
      }

      onUploaded(payload.data.url, file.name);
    } catch (error) {
      onError?.(
        error instanceof Error
          ? error.message
          : "Gagal mengunggah gambar. Silakan coba lagi."
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleFileChange}
        disabled={isUploading}
      />
      <Button
        type="button"
        variant="outlineSky"
        size="sm"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        className={className}
      >
        {isUploading ? (
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
        ) : (
          <Upload className="h-4 w-4" strokeWidth={1.75} />
        )}
        <span>{isUploading ? "Mengunggah..." : label}</span>
      </Button>
    </>
  );
}
