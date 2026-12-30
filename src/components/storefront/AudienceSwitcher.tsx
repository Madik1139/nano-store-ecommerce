"use client";

import type { Audience } from "@/lib/constants";
import { AUDIENCES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface AudienceSwitcherProps {
  showAdultTab: boolean;
  activeAudience: Audience;
  onChange?: (audience: Audience) => void;
}

export function AudienceSwitcher({
  showAdultTab,
  activeAudience,
  onChange,
}: AudienceSwitcherProps) {
  if (!showAdultTab) {
    return null;
  }

  return (
    <div
      role="tablist"
      aria-label="Segmen koleksi"
      className="inline-flex rounded-full border border-[#E2E8F0] bg-white p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeAudience === AUDIENCES.KIDS_GIRL}
        onClick={() => onChange?.(AUDIENCES.KIDS_GIRL)}
        className={cn(
          "min-h-[44px] rounded-full px-4 text-sm font-medium transition-colors cursor-pointer",
          activeAudience === AUDIENCES.KIDS_GIRL
            ? "bg-[#E0F2FE] text-[#0284C7]"
            : "text-[#64748B] hover:text-[#0F172A]"
        )}
      >
        Anak (5–12 Thn)
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeAudience === AUDIENCES.WOMEN_ADULT}
        onClick={() => onChange?.(AUDIENCES.WOMEN_ADULT)}
        className={cn(
          "min-h-[44px] rounded-full px-4 text-sm font-medium transition-colors cursor-pointer",
          activeAudience === AUDIENCES.WOMEN_ADULT
            ? "bg-[#FCE7F3] text-[#BE185D]"
            : "text-[#64748B] hover:text-[#0F172A]"
        )}
      >
        Dewasa
      </button>
    </div>
  );
}
