export class DomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly userMessage: string;

  constructor(code: string, statusCode: number, userMessage: string, debugMessage?: string) {
    super(debugMessage ?? userMessage);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.userMessage = userMessage;
  }
}

export class ValidationError extends DomainError {
  constructor(userMessage = "Data yang dikirim tidak valid.", debugMessage?: string) {
    super("VALIDATION_ERROR", 400, userMessage, debugMessage);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(userMessage = "Silakan login terlebih dahulu.", debugMessage?: string) {
    super("UNAUTHORIZED", 401, userMessage, debugMessage);
  }
}

export class ForbiddenError extends DomainError {
  constructor(userMessage = "Anda tidak memiliki akses untuk tindakan ini.", debugMessage?: string) {
    super("FORBIDDEN", 403, userMessage, debugMessage);
  }
}

export class NotFoundError extends DomainError {
  constructor(userMessage = "Data yang dicari tidak ditemukan.", debugMessage?: string) {
    super("NOT_FOUND", 404, userMessage, debugMessage);
  }
}

export class InsufficientStockError extends DomainError {
  constructor(
    userMessage = "Stok produk tidak mencukupi untuk jumlah yang diminta.",
    debugMessage?: string
  ) {
    super("INSUFFICIENT_STOCK", 409, userMessage, debugMessage);
  }
}

export class OrderExpiredError extends DomainError {
  constructor(userMessage = "Batas waktu pembayaran pesanan ini telah berakhir.", debugMessage?: string) {
    super("ORDER_EXPIRED", 409, userMessage, debugMessage);
  }
}

export class InvalidOrderTransitionError extends DomainError {
  constructor(
    fromStatus: string,
    toStatus: string,
    userMessage = "Perubahan status pesanan tidak diperbolehkan."
  ) {
    super(
      "INVALID_ORDER_TRANSITION",
      409,
      userMessage,
      `Illegal order status transition: ${fromStatus} -> ${toStatus}`
    );
  }
}

export class ExternalProviderError extends DomainError {
  constructor(
    userMessage = "Layanan eksternal sedang mengalami gangguan. Silakan coba lagi.",
    debugMessage?: string
  ) {
    super("EXTERNAL_PROVIDER_ERROR", 502, userMessage, debugMessage);
  }
}

export class InvalidSignatureError extends DomainError {
  constructor(
    userMessage = "Tanda tangan webhook tidak valid.",
    debugMessage?: string
  ) {
    super("INVALID_SIGNATURE", 401, userMessage, debugMessage);
  }
}

export const GENERIC_SYSTEM_ERROR_MESSAGE =
  "Terjadi kesalahan sistem. Silakan coba beberapa saat lagi.";

export function toSafeErrorMessage(error: unknown): string {
  if (error instanceof DomainError) {
    return error.userMessage;
  }
  return GENERIC_SYSTEM_ERROR_MESSAGE;
}
