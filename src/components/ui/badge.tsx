import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-heading text-[11px] font-semibold leading-[1.2] tracking-tight whitespace-nowrap",
  {
    variants: {
      variant: {
        discount: "bg-[#EC4899] text-white",
        new: "bg-[#E0F2FE] text-[#0284C7]",
        bestseller: "bg-[#FEF3C7] text-[#B45309]",
        softPink: "bg-[#FCE7F3] text-[#BE185D]",
        neutral: "bg-[#F1F5F9] text-[#475569]",
        success: "bg-[#D1FAE5] text-[#047857]",
        warning: "bg-[#FEF3C7] text-[#B45309]",
        danger: "bg-[#FEE2E2] text-[#B91C1C]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
