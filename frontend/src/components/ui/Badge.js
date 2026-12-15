import React from "react";
import { cn } from "@/lib/utils";

// Pill-shaped Badge for tags, categories, and statuses
export function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-[#6C5F8D]/15 text-[#4B3F6E] border border-[#9C8CB9]/40",
    secondary: "bg-[#9C8CB9]/20 text-[#4B3F6E] border border-[#9C8CB9]/30",
    outline: "border border-[#DCD7D5] bg-white text-[#6C5F8D]",
    success: "bg-[#F0FDF4] text-[#16A34A] border border-[#DCFCE7]",
    warning: "bg-[#FFFBEB] text-[#D97706] border border-[#FEF3C7]",
    danger: "bg-[#FEF2F2] text-[#EF4444] border border-[#FEE2E2]",
    purple: "bg-[#BA96C1]/25 text-[#4B3F6E] border border-[#BA96C1]/40",
    teal: "bg-[#F0FDFA] text-[#0D9488] border border-[#CCFBF1]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
