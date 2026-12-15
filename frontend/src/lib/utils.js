import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Helper to combine Tailwind CSS class names cleanly
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Convert total seconds into MM:SS format (example: 95 -> "01:35")
export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// Format a date string into a readable short date (example: "Nov 10, 2026")
export function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Pick badge colors based on scenario difficulty
export function getDifficultyColor(difficulty) {
  const level = (difficulty || "").toLowerCase();

  if (level === "beginner") {
    return "text-[#16A34A] bg-[#F0FDF4] border-[#DCFCE7]";
  }
  if (level === "advanced") {
    return "text-[#4B3F6E] bg-[#BA96C1]/25 border-[#BA96C1]/50";
  }
  return "text-[#6C5F8D] bg-[#9C8CB9]/20 border-[#9C8CB9]/40";
}
