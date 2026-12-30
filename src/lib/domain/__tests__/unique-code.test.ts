import { describe, expect, it } from "vitest";
import { STORE_DEFAULTS } from "@/lib/constants";
import { pickAvailableUniqueCode } from "@/lib/domain/unique-code";

describe("unique code generator", () => {
  it("picks an unused code in 101..499 range", () => {
    const used = new Set<number>([101, 102, 103]);
    const code = pickAvailableUniqueCode(used, () => 0);
    expect(code).toBe(104);
    expect(used.has(code)).toBe(false);
  });

  it("falls back safely when every code is occupied", () => {
    const allUsed = new Set<number>();
    for (let i = STORE_DEFAULTS.UNIQUE_CODE_MIN; i <= STORE_DEFAULTS.UNIQUE_CODE_MAX; i += 1) {
      allUsed.add(i);
    }
    expect(pickAvailableUniqueCode(allUsed)).toBe(STORE_DEFAULTS.UNIQUE_CODE_MIN);
  });
});
