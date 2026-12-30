import type { AllowedImageMimeType, UploadFolder } from "@/lib/domain/upload-validation";

export type { UploadFolder };

export interface UploadImageOptions {
  folder: UploadFolder;
  mimeType: AllowedImageMimeType;
  extension: string;
  filename?: string;
}

export interface UploadResult {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  bytes: number;
}

export interface StorageProvider {
  uploadImage(file: Buffer, options: UploadImageOptions): Promise<UploadResult>;
  deleteImage?(publicId: string): Promise<void>;
}
