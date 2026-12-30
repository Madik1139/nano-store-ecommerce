import { describe, expect, it } from "vitest";
import {
  formatIDR,
  formatOrderNumber,
  formatShortDateTimeID,
  formatWeight,
} from "@/lib/format";

describe("format helpers", () => {
  it("formats integer Rupiah amounts with thousand dots", () => {
    expect(formatIDR(145000)).toBe("Rp 145.000");
    expect(formatIDR(0)).toBe("Rp 0");
    expect(formatIDR(1250000)).toBe("Rp 1.250.000");
    expect(formatIDR(-25000)).toBe("-Rp 25.000");
  });

  it("handles non-finite values safely", () => {
    expect(formatIDR(Number.NaN)).toBe("Rp 0");
  });

  it("formats weights in grams and kilograms", () => {
    expect(formatWeight(250)).toBe("250 gr");
    expect(formatWeight(1000)).toBe("1 kg");
    expect(formatWeight(1250)).toBe("1,3 kg");
    expect(formatWeight(-50)).toBe("0 gr");
  });

  it("formats order numbers with padded date, sequence, and optional random suffix", () => {
    const date = new Date(2026, 11, 30);
    expect(formatOrderNumber(date, 1)).toBe("NS-20261230-001");
    expect(formatOrderNumber(date, 42)).toBe("NS-20261230-042");
    expect(formatOrderNumber(date, 1, "k7m4")).toBe("NS-20261230-001-K7M4");
  });

  it("formats ISO timestamps in id-ID and returns empty string for invalid dates", () => {
    const formatted = formatShortDateTimeID("2026-12-30T10:30:00.000Z");
    expect(formatted).toContain("2026");
    expect(formatShortDateTimeID("invalid-date")).toBe("");
  });
});
