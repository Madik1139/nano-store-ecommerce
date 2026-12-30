import { describe, expect, it } from "vitest";
import { computeCountdown } from "@/hooks/use-countdown";

describe("computeCountdown", () => {
  it("formats remaining time in HH:MM:SS and detects expiration accurately", () => {
    const target = Date.parse("2026-12-30T16:00:00Z");
    const now = Date.parse("2026-12-30T10:15:30Z");

    const state = computeCountdown(target, now);
    expect(state.isExpired).toBe(false);
    expect(state.hours).toBe(5);
    expect(state.minutes).toBe(44);
    expect(state.seconds).toBe(30);
    expect(state.formatted).toBe("05:44:30");

    const expired = computeCountdown(target, target + 5000);
    expect(expired.isExpired).toBe(true);
    expect(expired.formatted).toBe("00:00:00");
  });
});
