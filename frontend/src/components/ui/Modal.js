"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// Smoothly curved popup modal window
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
}) {
  // Close modal when user presses Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidths = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Soft tinted backdrop */}
      <div
        className="fixed inset-0 bg-[#4B3F6E]/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Curved Modal Box */}
      <div
        className={cn(
          "relative z-10 w-full rounded-[2rem] bg-white p-6 sm:p-7 shadow-2xl border border-[#E8E3EC] transition-all",
          maxWidths[maxWidth]
        )}
      >
        <div className="flex items-start justify-between pb-4 border-b border-[#F4F1F8]">
          <div>
            {title && <h3 className="text-lg font-bold text-[#4B3F6E]">{title}</h3>}
            {description && <p className="text-xs text-[#6C5F8D] mt-1">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#9C8CB9] hover:text-[#4B3F6E] hover:bg-[#FAF8FC] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
