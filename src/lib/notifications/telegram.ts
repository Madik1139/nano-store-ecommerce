import { formatIDR } from "@/lib/format";
import type { AdminNotificationPayload } from "@/lib/notifications/types";

export interface TelegramNotificationOptions {
  botToken?: string;
  chatId?: string | null;
  fetchImpl?: typeof fetch;
}

export function formatTelegramAdminMessage(payload: AdminNotificationPayload): string {
  const heading =
    payload.event === "PAYMENT_PROOF_UPLOADED"
      ? `Bukti Transfer Diunggah — ${payload.storeName}`
      : `Pesanan Baru — ${payload.storeName}`;

  const lines = [
    heading,
    `No. Pesanan: ${payload.orderNumber}`,
    `Pembeli: ${payload.customerName} (${payload.customerPhone})`,
    payload.itemCount ? `Jumlah: ${payload.itemCount} pcs` : "",
    payload.courierLabel ? `Kurir: ${payload.courierLabel}` : "",
    `Total: ${formatIDR(payload.totalAmount)}`,
    payload.proofImageUrl ? `Bukti: ${payload.proofImageUrl}` : "",
  ].filter(Boolean);

  return lines.join("\n");
}

export async function sendTelegramAdminNotification(
  payload: AdminNotificationPayload,
  options: TelegramNotificationOptions = {}
): Promise<boolean> {
  const botToken = (options.botToken ?? process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
  const chatId = (
    options.chatId ??
    payload.telegramChatId ??
    process.env.TELEGRAM_ADMIN_CHAT_ID ??
    ""
  ).trim();

  if (!botToken || !chatId) {
    return false;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const text = formatTelegramAdminMessage(payload);

  const response = await fetchImpl(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.warn(`[NOTIFY_TELEGRAM] Failed (${response.status}): ${detail}`);
    return false;
  }

  return true;
}
