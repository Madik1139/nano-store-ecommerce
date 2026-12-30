import { formatIDR } from "@/lib/format";
import type { AdminNotificationPayload } from "@/lib/notifications/types";

export interface ResendEmailOptions {
  apiKey?: string;
  fromEmail?: string;
  toEmail?: string | null;
  fetchImpl?: typeof fetch;
}

export function formatAdminEmailContent(payload: AdminNotificationPayload): {
  subject: string;
  text: string;
} {
  if (payload.event === "PAYMENT_PROOF_UPLOADED") {
    return {
      subject: `[${payload.storeName}] Bukti Transfer Diunggah — ${payload.orderNumber}`,
      text: [
        `Pembeli telah mengunggah bukti transfer untuk pesanan ${payload.orderNumber}.`,
        "",
        `Nama Pembeli: ${payload.customerName}`,
        `No. WhatsApp: ${payload.customerPhone}`,
        `Total Transfer: ${formatIDR(payload.totalAmount)}`,
        payload.proofImageUrl ? `Bukti Transfer: ${payload.proofImageUrl}` : "",
        "",
        "Silakan cek dan verifikasi pembayaran melalui Panel Admin NANO STORE.",
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  return {
    subject: `[${payload.storeName}] Pesanan Baru — ${payload.orderNumber}`,
    text: [
      `Ada pesanan baru masuk di ${payload.storeName}.`,
      "",
      `No. Pesanan: ${payload.orderNumber}`,
      `Nama Pembeli: ${payload.customerName}`,
      `No. WhatsApp: ${payload.customerPhone}`,
      payload.itemCount ? `Jumlah Item: ${payload.itemCount} pcs` : "",
      payload.courierLabel ? `Kurir: ${payload.courierLabel}` : "",
      `Total Bayar: ${formatIDR(payload.totalAmount)}`,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export async function sendResendAdminNotification(
  payload: AdminNotificationPayload,
  options: ResendEmailOptions = {}
): Promise<boolean> {
  const apiKey = (options.apiKey ?? process.env.RESEND_API_KEY ?? "").trim();
  const toEmail = (
    options.toEmail ??
    payload.notificationEmail ??
    process.env.NOTIFICATION_ADMIN_EMAIL ??
    ""
  ).trim();
  const fromEmail = (
    options.fromEmail ??
    process.env.NOTIFICATION_FROM_EMAIL ??
    "order@nanostore.id"
  ).trim();

  if (!apiKey || !toEmail) {
    return false;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const { subject, text } = formatAdminEmailContent(payload);

  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject,
      text,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.warn(`[NOTIFY_RESEND] Failed (${response.status}): ${detail}`);
    return false;
  }

  return true;
}
