import type { BankAccountSnapshot } from "@/lib/adapters/payment/types";
import {
  DEFAULT_ACTIVE_COURIERS,
  POLICY_TEXT,
  STORE_DEFAULTS,
} from "@/lib/constants";
import { prisma } from "@/lib/db";

export interface FullStoreSettings {
  storeName: string;
  announcementText: string;
  whatsappNumber: string;
  shopeeUrl: string;
  tiktokUrl: string;
  originSubdistrictId: string;
  originLabel: string;
  activeCouriers: string[];
  manualTransferEnabled: boolean;
  midtransEnabled: boolean;
  midtransMode: "SANDBOX" | "PRODUCTION";
  paymentExpiryHours: number;
  uniqueCodeEnabled: boolean;
  returnPolicyText: string;
  telegramChatId: string | null;
  notificationEmail: string | null;
}

export interface StoreSettingsRepository {
  getSettings(): Promise<FullStoreSettings>;
  getActiveBankAccounts(): Promise<BankAccountSnapshot[]>;
}

const FALLBACK_SETTINGS: FullStoreSettings = {
  storeName: STORE_DEFAULTS.STORE_NAME,
  announcementText: POLICY_TEXT.NO_CANCEL_REMINDER,
  whatsappNumber: STORE_DEFAULTS.DEFAULT_WHATSAPP_NUMBER,
  shopeeUrl: "https://shopee.co.id/storenano",
  tiktokUrl: "https://www.tiktok.com/@nanostore.official",
  originSubdistrictId: process.env.SHIPPING_ORIGIN_SUBDISTRICT_ID ?? "",
  originLabel: "Bekasi",
  activeCouriers: [...DEFAULT_ACTIVE_COURIERS],
  manualTransferEnabled: true,
  midtransEnabled: false,
  midtransMode: "SANDBOX",
  paymentExpiryHours: STORE_DEFAULTS.PAYMENT_EXPIRY_HOURS,
  uniqueCodeEnabled: true,
  returnPolicyText: POLICY_TEXT.RETURN_POLICY_SUMMARY,
  telegramChatId: process.env.TELEGRAM_ADMIN_CHAT_ID || null,
  notificationEmail: process.env.NOTIFICATION_ADMIN_EMAIL || null,
};

function parseCouriers(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [...DEFAULT_ACTIVE_COURIERS];
  }
  const parsed = raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : [...DEFAULT_ACTIVE_COURIERS];
}

export class PrismaStoreSettingsRepository implements StoreSettingsRepository {
  async getSettings(): Promise<FullStoreSettings> {
    const setting = await prisma.storeSetting.findUnique({
      where: { id: "default" },
    });

    if (!setting) {
      return FALLBACK_SETTINGS;
    }

    return {
      storeName: setting.storeName,
      announcementText: setting.announcementText,
      whatsappNumber: setting.whatsappNumber,
      shopeeUrl: setting.shopeeUrl,
      tiktokUrl: setting.tiktokUrl,
      originSubdistrictId:
        setting.originSubdistrictId || process.env.SHIPPING_ORIGIN_SUBDISTRICT_ID || "",
      originLabel: setting.originLabel,
      activeCouriers: parseCouriers(setting.activeCouriersJson),
      manualTransferEnabled: setting.manualTransferEnabled,
      midtransEnabled: setting.midtransEnabled,
      midtransMode: setting.midtransMode === "PRODUCTION" ? "PRODUCTION" : "SANDBOX",
      paymentExpiryHours:
        setting.paymentExpiryHours > 0
          ? setting.paymentExpiryHours
          : STORE_DEFAULTS.PAYMENT_EXPIRY_HOURS,
      uniqueCodeEnabled: setting.uniqueCodeEnabled,
      returnPolicyText: setting.returnPolicyText,
      telegramChatId: setting.telegramChatId || process.env.TELEGRAM_ADMIN_CHAT_ID || null,
      notificationEmail:
        setting.notificationEmail || process.env.NOTIFICATION_ADMIN_EMAIL || null,
    };
  }

  async getActiveBankAccounts(): Promise<BankAccountSnapshot[]> {
    const accounts = await prisma.bankAccount.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        bankName: true,
        accountNumber: true,
        accountHolder: true,
      },
    });
    return accounts;
  }
}

export const storeSettingsRepository: StoreSettingsRepository =
  new PrismaStoreSettingsRepository();
