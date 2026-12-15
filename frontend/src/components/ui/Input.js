"use client";

import React from "react";
import { cn } from "@/lib/utils";

// Curved input box with optional label and error message
export function Input({
  className,
  type = "text",
  error,
  label,
  helperText,
  id,
  ...props
}) {
  const inputId =
    id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] pl-1"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={cn(
          "flex h-11 w-full rounded-2xl border border-[#DCD7D5] bg-white px-4 py-2 text-sm text-[#2D2545] placeholder:text-[#9C8CB9] focus:outline-none focus:ring-2 focus:ring-[#6C5F8D]/25 focus:border-[#6C5F8D] transition-all disabled:cursor-not-allowed disabled:opacity-50 shadow-xs",
          error && "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-[#EF4444] font-semibold pl-1">{error}</p>}
      {helperText && !error && <p className="text-xs text-[#6C5F8D] pl-1">{helperText}</p>}
    </div>
  );
}
