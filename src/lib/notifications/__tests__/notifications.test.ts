import { describe, expect, it, vi } from "vitest";
import { notifyAdmin } from "@/lib/notifications";
import {
  formatAdminEmailContent,
  sendResendAdminNotification,
} from "@/lib/notifications/resend";
import {
  formatTelegramAdminMessage,
  sendTelegramAdminNotification,
} from "@/lib/notifications/telegram";
import type { AdminNotificationPayload } from "@/lib/notifications/types";

const BASE_PAYLOAD: AdminNotificationPayload = {
  event: "ORDER_CREATED",
  storeName: "NANO STORE",
  orderNumber: "NS-20261230-001",
  customerName: "Ibu Rina",
  customerPhone: "628123456789",
  totalAmount: 157234,
  itemCount: 2,
  courierLabel: "JNE REG",
  notificationEmail: "admin@nanostore.id",
  telegramChatId: "12345678",
};

describe("admin notifications", () => {
  it("formats order created and payment proof uploaded messages cleanly", () => {
    const createdEmail = formatAdminEmailContent(BASE_PAYLOAD);
    expect(createdEmail.subject).toContain("Pesanan Baru");
    expect(createdEmail.text).toContain("Rp 157.234");

    const proofTelegram = formatTelegramAdminMessage({
      ...BASE_PAYLOAD,
      event: "PAYMENT_PROOF_UPLOADED",
      proofImageUrl: "https://res.cloudinary.com/demo/proof.jpg",
    });
    expect(proofTelegram).toContain("Bukti Transfer Diunggah");
    expect(proofTelegram).toContain("https://res.cloudinary.com/demo/proof.jpg");
  });

  it("skips channels cleanly when credentials are missing", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    expect(
      await sendResendAdminNotification(BASE_PAYLOAD, {
        apiKey: "",
        fetchImpl: fetchMock,
      })
    ).toBe(false);
    expect(
      await sendTelegramAdminNotification(BASE_PAYLOAD, {
        botToken: "",
        fetchImpl: fetchMock,
      })
    ).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("dispatches Resend & Telegram without throwing when a channel fails", async () => {
    const prevResend = process.env.RESEND_API_KEY;
    const prevTelegram = process.env.TELEGRAM_BOT_TOKEN;
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.TELEGRAM_BOT_TOKEN = "tg_test_token";

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    try {
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(new Response(JSON.stringify({ id: "em_1" }), { status: 200 }))
        .mockRejectedValueOnce(new Error("Telegram unreachable"));

      const result = await notifyAdmin(BASE_PAYLOAD, { fetchImpl: fetchMock });
      expect(result).toEqual({ emailSent: true, telegramSent: false });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      warnSpy.mockRestore();
      process.env.RESEND_API_KEY = prevResend;
      process.env.TELEGRAM_BOT_TOKEN = prevTelegram;
    }
  });
});
