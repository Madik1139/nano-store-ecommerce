import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  maskIndonesianPhone,
  maskShippingAddress,
  normalizeIndonesianPhone,
} from "@/lib/domain/phone";

describe("phone normalization domain rules", () => {
  it("normalizes Indonesian phone formats into 62-prefixed digits", () => {
    expect(normalizeIndonesianPhone("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeIndonesianPhone("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeIndonesianPhone("6281234567890")).toBe("6281234567890");
    expect(normalizeIndonesianPhone("81234567890")).toBe("6281234567890");
    expect(normalizeIndonesianPhone("   ")).toBe("");
  });

  it("builds WhatsApp deep links with encoded message", () => {
    expect(buildWhatsAppUrl("0812-9000-1234", "Halo admin NANO")).toBe(
      "https://wa.me/6281290001234?text=Halo%20admin%20NANO"
    );
    expect(buildWhatsAppUrl("081290001234")).toBe("https://wa.me/6281290001234");
  });

  it("masks phone numbers and street addresses for public order view", () => {
    expect(maskIndonesianPhone("6285232005698")).toBe("6285******698");
    expect(maskIndonesianPhone("")).toBe("");
    expect(maskShippingAddress("Jl. Melati Indah Blok B2 No. 14")).toBe(
      "Jl. Melati Indah***"
    );
    expect(maskShippingAddress("Jl. Melati")).toBe("Jl. Me***");
  });
});
