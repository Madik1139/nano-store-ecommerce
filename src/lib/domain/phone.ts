export function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    return "";
  }
  if (digits.startsWith("62")) {
    return digits;
  }
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(rawPhone: string, message?: string): string {
  const normalized = normalizeIndonesianPhone(rawPhone);
  const baseUrl = `https://wa.me/${normalized}`;
  if (!message || !message.trim()) {
    return baseUrl;
  }
  return `${baseUrl}?text=${encodeURIComponent(message.trim())}`;
}

export function maskIndonesianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length <= 6) {
    return digits ? `${digits.slice(0, 2)}***` : "";
  }
  const head = digits.slice(0, 4);
  const tail = digits.slice(-3);
  return `${head}${"*".repeat(Math.max(3, digits.length - 7))}${tail}`;
}

export function maskShippingAddress(rawAddress: string): string {
  const trimmed = rawAddress.trim();
  if (!trimmed) {
    return "";
  }
  if (trimmed.length <= 16) {
    return `${trimmed.slice(0, Math.min(6, trimmed.length))}***`;
  }
  return `${trimmed.slice(0, 16).trimEnd()}***`;
}
