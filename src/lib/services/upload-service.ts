import { ORDER_STATUSES } from "@/lib/constants";
import {
  requiresAdminForUploadFolder,
  validateImageUpload,
  type UploadFolder,
} from "@/lib/domain/upload-validation";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import {
  expireStaleOrders,
  type ExpireStaleOrdersOptions,
} from "@/lib/orders/expire";
import {
  orderLookupRepository,
  type OrderLookupRepository,
} from "@/lib/repositories/order-lookup-repository";
import { getStorageProvider } from "@/lib/storage";
import type { StorageProvider, UploadResult } from "@/lib/storage/types";

const UPLOADABLE_PAYMENT_PROOF_STATUSES = new Set<string>([
  ORDER_STATUSES.PENDING_PAYMENT,
  ORDER_STATUSES.WAITING_VERIFICATION,
]);

export interface UploadServiceDeps {
  storageProvider: StorageProvider;
  orderLookup: OrderLookupRepository;
  requireAdmin: () => Promise<{ id: string; role: "ADMIN" }>;
  expireStaleOrders?: (options?: ExpireStaleOrdersOptions) => Promise<unknown>;
}

export interface HandleUploadInput {
  fileBytes: Buffer;
  declaredMimeType: string;
  originalFilename?: string;
  folder: UploadFolder;
  orderNumber?: string;
}

export function createUploadService(deps: UploadServiceDeps) {
  return {
    async handleUpload(input: HandleUploadInput): Promise<UploadResult> {
      // 1. Authorization check per folder
      if (requiresAdminForUploadFolder(input.folder)) {
        await deps.requireAdmin();
      } else {
        const orderNumber = input.orderNumber?.trim();
        if (!orderNumber) {
          throw new ValidationError(
            "Nomor pesanan wajib diisi untuk unggah bukti transfer."
          );
        }

        if (deps.expireStaleOrders) {
          await deps.expireStaleOrders({ orderNumber });
        }

        const order = await deps.orderLookup.findByOrderNumber(orderNumber);
        if (!order) {
          throw new NotFoundError("Pesanan tidak ditemukan.");
        }

        if (!UPLOADABLE_PAYMENT_PROOF_STATUSES.has(order.status)) {
          throw new ForbiddenError(
            "Bukti transfer hanya dapat diunggah untuk pesanan yang menunggu pembayaran."
          );
        }
      }

      // 2. Validate size, MIME type, and file header magic bytes
      const validation = validateImageUpload({
        bytes: input.fileBytes,
        declaredMimeType: input.declaredMimeType,
      });

      if (!validation.ok) {
        throw new ValidationError(validation.message, `Upload rejected: ${validation.reason}`);
      }

      // 3. Upload exclusively to external storage (never local disk)
      return deps.storageProvider.uploadImage(input.fileBytes, {
        folder: input.folder,
        mimeType: validation.mimeType,
        extension: validation.extension,
        filename: input.originalFilename,
      });
    },
  };
}

export async function executeUpload(input: HandleUploadInput): Promise<UploadResult> {
  const { requireAdmin } = await import("@/lib/auth");
  const service = createUploadService({
    storageProvider: getStorageProvider(),
    orderLookup: orderLookupRepository,
    requireAdmin,
    expireStaleOrders,
  });
  return service.handleUpload(input);
}
