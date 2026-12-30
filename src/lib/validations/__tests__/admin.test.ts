import { describe, expect, it } from "vitest";
import {
  rejectPaymentSchema,
  shipOrderSchema,
  updateStoreSettingsSchema,
  updateVariantStockSchema,
  upsertProductSchema,
} from "@/lib/validations/admin";

describe("admin Zod validation schemas", () => {
  it("requires rejection reason and valid tracking number", () => {
    expect(rejectPaymentSchema.safeParse({ orderId: "o1", rejectionReason: "No" }).success).toBe(
      false
    );
    expect(
      rejectPaymentSchema.safeParse({ orderId: "o1", rejectionReason: "Nominal kurang kode unik" })
        .success
    ).toBe(true);
    expect(shipOrderSchema.safeParse({ orderId: "o1", trackingNumber: "12" }).success).toBe(false);
    expect(shipOrderSchema.safeParse({ orderId: "o1", trackingNumber: "JNE12345" }).success).toBe(
      true
    );
  });

  it("rejects negative stock values", () => {
    expect(updateVariantStockSchema.safeParse({ variantId: "v1", stock: -1 }).success).toBe(false);
    expect(updateVariantStockSchema.safeParse({ variantId: "v1", stock: 0 }).success).toBe(true);
  });

  it("validates duplicate SKUs and compareAtPrice > basePrice on products", () => {
    const baseInput = {
      name: "Dress Cantik",
      slug: "dress-cantik",
      description: "Dress bahan katun lembut untuk anak.",
      material: "Katun Jepang",
      careInstructions: "Cuci air dingin",
      audience: "KIDS_GIRL" as const,
      categoryId: "cat-1",
      basePrice: 150000,
      compareAtPrice: 140000,
      weightGram: 250,
      sizeChart: {
        title: "Ukuran",
        note: "",
        headers: ["Ukuran", "LD"],
        rows: [["S", "68"]],
      },
      images: [{ url: "/images/a.jpg", alt: "a", colorName: null, isPrimary: true, sortOrder: 1 }],
      variants: [
        {
          sku: "NS-1",
          colorName: "Sky",
          colorHex: "#38BDF8",
          sizeLabel: "S",
          ageLabel: "5–6 Thn",
          priceOverride: null,
          stock: 3,
          isActive: true,
        },
        {
          sku: "ns-1",
          colorName: "Pink",
          colorHex: "#F472B6",
          sizeLabel: "M",
          ageLabel: "7–8 Thn",
          priceOverride: null,
          stock: 2,
          isActive: true,
        },
      ],
    };

    const parsed = upsertProductSchema.safeParse(baseInput);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const messages = parsed.error.issues.map((i) => i.message).join(" ");
      expect(messages).toContain("duplikat");
      expect(messages).toContain("Harga coret");
    }
  });

  it("normalizes WhatsApp number and requires at least one payment method", () => {
    const valid = updateStoreSettingsSchema.safeParse({
      storeName: "NANO STORE",
      announcementText: "Cek pesanan sebelum checkout.",
      whatsappNumber: "085232005698",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://www.tiktok.com/@nanostore.official",
      originSubdistrictId: "bekasi-tambun",
      originLabel: "Tambun Selatan",
      activeCouriers: ["jne"],
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Tukar size maksimal 2x24 jam dengan video unboxing.",
      telegramChatId: "",
      notificationEmail: "",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.whatsappNumber).toBe("6285232005698");
    }

    const noPayment = updateStoreSettingsSchema.safeParse({
      storeName: "NANO STORE",
      announcementText: "Cek pesanan sebelum checkout.",
      whatsappNumber: "085232005698",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://www.tiktok.com/@nanostore.official",
      originSubdistrictId: "bekasi-tambun",
      originLabel: "Tambun Selatan",
      activeCouriers: ["jne"],
      manualTransferEnabled: false,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Tukar size maksimal 2x24 jam dengan video unboxing.",
    });
    expect(noPayment.success).toBe(false);
  });
});
