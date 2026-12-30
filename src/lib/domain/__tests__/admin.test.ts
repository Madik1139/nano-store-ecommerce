import { describe, expect, it } from "vitest";
import {
  computeDashboardMetrics,
  generateVariantMatrixCombinations,
  isLowStock,
  slugify,
} from "@/lib/domain/admin";

describe("admin domain helpers", () => {
  it("slugifies Indonesian product and category titles cleanly", () => {
    expect(slugify("Clara Smocked Floral Midi Dress!")).toBe(
      "clara-smocked-floral-midi-dress"
    );
    expect(slugify("  Rok & Celana Anak  ")).toBe("rok-celana-anak");
    expect(slugify("Setelan---Gingham 2026")).toBe("setelan-gingham-2026");
  });

  it("identifies low stock variants using threshold <= 3", () => {
    expect(isLowStock(0)).toBe(true);
    expect(isLowStock(3)).toBe(true);
    expect(isLowStock(4)).toBe(false);
    expect(isLowStock(5, 5)).toBe(true);
  });

  it("computes revenue strictly from paid statuses and counts every status in WIB", () => {
    // 2026-12-30T15:00:00Z = 2026-12-30 22:00 WIB
    const now = new Date("2026-12-30T15:00:00.000Z");
    const metrics = computeDashboardMetrics(
      [
        { status: "PROCESSING", totalAmount: 150000, createdAt: "2026-12-30T02:00:00.000Z" },
        { status: "SHIPPED", totalAmount: 200000, createdAt: "2026-12-20T05:00:00.000Z" },
        { status: "COMPLETED", totalAmount: 100000, createdAt: "2026-11-15T05:00:00.000Z" },
        { status: "PENDING_PAYMENT", totalAmount: 99000, createdAt: "2026-12-30T03:00:00.000Z" },
        { status: "WAITING_VERIFICATION", totalAmount: 120000, createdAt: "2026-12-30T04:00:00.000Z" },
        { status: "CANCELLED", totalAmount: 80000, createdAt: "2026-12-30T04:00:00.000Z" },
        { status: "EXPIRED", totalAmount: 75000, createdAt: "2026-12-30T04:00:00.000Z" },
      ],
      now
    );

    expect(metrics.todayRevenue).toBe(150000);
    expect(metrics.monthRevenue).toBe(350000);
    expect(metrics.totalRevenue).toBe(450000);
    expect(metrics.paidOrderCount).toBe(3);
    expect(metrics.totalOrderCount).toBe(7);
    expect(metrics.statusCounts.WAITING_VERIFICATION).toBe(1);
    expect(metrics.statusCounts.PENDING_PAYMENT).toBe(1);
    expect(metrics.statusCounts.PROCESSING).toBe(1);
    expect(metrics.statusCounts.SHIPPED).toBe(1);
    expect(metrics.statusCounts.COMPLETED).toBe(1);
    expect(metrics.statusCounts.CANCELLED).toBe(1);
    expect(metrics.statusCounts.EXPIRED).toBe(1);
  });

  it("generates unique SKU matrix with age labels for kids and null for adult", () => {
    const kidsRows = generateVariantMatrixCombinations({
      skuPrefix: "clara",
      audience: "KIDS_GIRL",
      colors: [{ colorName: "Sky Blue", colorHex: "#7dd3fc" }],
      sizes: ["S", "M"],
      defaultStock: 4,
      existingSkus: new Set(["CLAR-SKYB-S"]),
    });

    expect(kidsRows).toHaveLength(2);
    expect(kidsRows[0]).toMatchObject({
      sku: "CLAR-SKYB-S-2",
      colorHex: "#7DD3FC",
      ageLabel: "5–6 Thn",
      stock: 4,
    });
    expect(kidsRows[1]?.ageLabel).toBe("7–8 Thn");

    const adultRows = generateVariantMatrixCombinations({
      skuPrefix: "mama",
      audience: "WOMEN_ADULT",
      colors: [{ colorName: "Ivory", colorHex: "invalid" }],
      sizes: ["M"],
    });
    expect(adultRows[0]?.ageLabel).toBeNull();
    expect(adultRows[0]?.colorHex).toBe("#38BDF8");
  });
});
