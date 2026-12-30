import { STORE_DEFAULTS } from "@/lib/constants";

export function pickAvailableUniqueCode(
  usedCodes: ReadonlySet<number>,
  randomFn: () => number = Math.random
): number {
  const min = STORE_DEFAULTS.UNIQUE_CODE_MIN;
  const max = STORE_DEFAULTS.UNIQUE_CODE_MAX;
  const available: number[] = [];

  for (let code = min; code <= max; code += 1) {
    if (!usedCodes.has(code)) {
      available.push(code);
    }
  }

  if (available.length === 0) {
    return min;
  }

  const index = Math.min(available.length - 1, Math.floor(randomFn() * available.length));
  return available[index] ?? min;
}
