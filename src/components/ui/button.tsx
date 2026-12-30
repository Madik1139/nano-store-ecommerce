import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary: "bg-[#0284C7] text-white hover:bg-[#0369A1] active:bg-[#075985]",
        secondary: "bg-[#E0F2FE] text-[#0284C7] hover:bg-[#BAE6FD]",
        outline:
          "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7]",
        outlineSky:
          "border border-[#0284C7] bg-white text-[#0284C7] hover:bg-[#E0F2FE]",
        ghost: "text-[#0F172A] hover:bg-[#E0F2FE]/70 hover:text-[#0284C7]",
        pink: "bg-[#EC4899] text-white hover:bg-[#DB2777]",
        destructive: "bg-[#EF4444] text-white hover:bg-[#DC2626]",
      },
      size: {
        default: "min-h-[44px] px-5 py-2.5 text-sm",
        sm: "min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-xs",
        lg: "min-h-[48px] px-6 py-3 text-sm sm:text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
