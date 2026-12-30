import { describe, expect, it } from "vitest";
import { buildShippingCacheKey, calculateTotalWeightGram } from "@/lib/domain/shipping";

describe("shipping domain rules", () => {
  it("sums garment weights across quantities and applies default/minimum floors", () => {
    expect(
      calculateTotalWeightGram([
        { weightGram: 260, quantity: 2 },
        { weightGram: 210, quantity: 1 },
      ])
    ).toBe(730);

    expect(calculateTotalWeightGram([{ weightGram: 0, quantity: 2 }])).toBe(500);
    expect(calculateTotalWeightGram([])).toBe(100);
    expect(calculateTotalWeightGram([{ weightGram: 40, quantity: 1 }])).toBe(100);
  });

  it("builds canonical deduplicated shipping cache keys", () => {
    const keyA = buildShippingCacheKey(" 501 ", " 622 ", 750, ["JNT", "jne", "sicepat", "JNE"]);
    const keyB = buildShippingCacheKey("501", "622", 750, ["sicepat", "jnt", "jne"]);
    expect(keyA).toBe("501:622:750:jne,jnt,sicepat");
    expect(keyA).toBe(keyB);
  });
});
