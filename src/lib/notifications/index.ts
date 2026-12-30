import { sendResendAdminNotification } from "@/lib/notifications/resend";
import { sendTelegramAdminNotification } from "@/lib/notifications/telegram";
import type {
  AdminNotificationPayload,
  NotificationDispatchResult,
} from "@/lib/notifications/types";

export async function notifyAdmin(
  payload: AdminNotificationPayload,
  options?: { fetchImpl?: typeof fetch }
): Promise<NotificationDispatchResult> {
  const [emailResult, telegramResult] = await Promise.allSettled([
    sendResendAdminNotification(payload, { fetchImpl: options?.fetchImpl }),
    sendTelegramAdminNotification(payload, { fetchImpl: options?.fetchImpl }),
  ]);

  if (emailResult.status === "rejected") {
    console.warn("[NOTIFY_RESEND] Unexpected error:", emailResult.reason);
  }
  if (telegramResult.status === "rejected") {
    console.warn("[NOTIFY_TELEGRAM] Unexpected error:", telegramResult.reason);
  }

  return {
    emailSent: emailResult.status === "fulfilled" ? emailResult.value : false,
    telegramSent: telegramResult.status === "fulfilled" ? telegramResult.value : false,
  };
}
