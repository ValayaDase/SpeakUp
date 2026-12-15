import React from "react";
import { cn } from "@/lib/utils";

// Softly curved white card container
export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-[1.75rem] border border-[#E8E3EC] bg-white text-[#2D2545] shadow-[0_6px_24px_rgba(75,63,110,0.05)] transition-all duration-200",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      className={cn("font-bold text-base sm:text-lg tracking-tight text-[#4B3F6E]", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }) {
  return (
    <p
      className={cn("text-xs sm:text-sm text-[#6C5F8D] leading-relaxed", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }) {
  return <div className={cn("p-6 pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return (
    <div
      className={cn("flex items-center p-6 pt-0 border-t border-[#F4F1F8] mt-4", className)}
      {...props}
    />
  );
}
