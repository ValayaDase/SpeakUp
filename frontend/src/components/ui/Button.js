"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

// Reusable curved pill-shaped Button component
export function Button({
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  children,
  disabled,
  ...props
}) {
  // Base curved pill styles
  const baseStyles =
    "inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5F8D]/40 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer rounded-full";

  // Color styles using the purple palette
  const variants = {
    primary:
      "bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white hover:from-[#5D507D] hover:to-[#3E335C] active:scale-[0.98] shadow-md shadow-[#6C5F8D]/25",
    secondary:
      "bg-[#9C8CB9]/20 text-[#4B3F6E] hover:bg-[#9C8CB9]/30 border border-[#9C8CB9]/30 active:scale-[0.98]",
    outline:
      "border border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC] hover:border-[#9C8CB9] active:scale-[0.98] shadow-xs",
    ghost:
      "text-[#6C5F8D] hover:text-[#4B3F6E] hover:bg-[#9C8CB9]/15 active:bg-[#9C8CB9]/25",
    danger:
      "bg-[#EF4444] text-white hover:bg-[#DC2626] active:scale-[0.98] shadow-sm focus-visible:ring-[#EF4444]/30",
    accent:
      "bg-gradient-to-r from-[#BA96C1] to-[#9C8CB9] text-[#4B3F6E] hover:brightness-95 active:scale-[0.98] shadow-sm",
  };

  // Button size presets
  const sizes = {
    sm: "h-9 px-4 text-xs gap-1.5",
    md: "h-11 px-6 text-sm gap-2",
    lg: "h-13 px-8 text-base gap-2.5",
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin text-current" />}
      {children}
    </button>
  );
}
