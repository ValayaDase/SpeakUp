"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Mic,
  TrendingUp,
  Settings,
  Sparkles,
  LogOut,
  LogIn,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Sidebar navigation shown on the main app layout
export function Sidebar({ onMobileClose, isCollapsed = false, onToggleCollapse }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Practice Scenarios", href: "/scenarios", icon: Mic },
    { label: "Progress Analytics", href: "/progress", icon: TrendingUp },
    { label: "Settings & Privacy", href: "/settings", icon: Settings },
  ];

  function getInitials(name) {
    if (!name) return "G";
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  return (
    <aside
      className={cn(
        "flex h-full flex-col justify-between border-r border-[#E8E3EC] bg-white p-4 select-none transition-all duration-200",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      <div className="space-y-6">
        {/* Top Brand & Collapse Toggle */}
        <div className="flex items-center justify-between px-1 py-1">
          <Link
            href="/"
            onClick={onMobileClose}
            className="flex items-center gap-2.5 group overflow-hidden"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C5F8D] to-[#4B3F6E] text-white shadow-md shadow-[#6C5F8D]/20 group-hover:scale-105 transition-transform">
              <Sparkles className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-tight text-[#4B3F6E]">
                  Speak<span className="text-[#9C8CB9]">Up</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#6C5F8D] -mt-1">
                  Personal Coach
                </span>
              </div>
            )}
          </Link>

          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex p-1.5 rounded-full text-[#9C8CB9] hover:text-[#4B3F6E] hover:bg-[#FAF8FC] transition-colors cursor-pointer"
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-semibold transition-all group",
                  isActive
                    ? "bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-md shadow-[#6C5F8D]/20"
                    : "text-[#6C5F8D] hover:bg-[#FAF8FC] hover:text-[#4B3F6E]"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-white"
                        : "text-[#9C8CB9] group-hover:text-[#6C5F8D]"
                    )}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && isActive && (
                  <ChevronRight className="h-3.5 w-3.5 text-white/80" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card (if logged in) OR Login Prompt (if guest) */}
      <div className="pt-4 border-t border-[#F4F1F8] space-y-2.5">
        {user ? (
          <>
            <Link
              href="/settings"
              onClick={onMobileClose}
              className="flex items-center gap-3 p-2 rounded-full hover:bg-[#FAF8FC] transition-colors group cursor-pointer border border-transparent hover:border-[#E8E3EC]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#9C8CB9]/25 text-xs font-bold text-[#4B3F6E]">
                {getInitials(user.name)}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-bold text-[#4B3F6E] truncate">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-[#6C5F8D] truncate">
                    {user.email}
                  </span>
                </div>
              )}
            </Link>

            <button
              onClick={handleLogout}
              title={isCollapsed ? "Sign Out" : undefined}
              className="flex w-full items-center justify-center sm:justify-start gap-2 rounded-full px-3.5 py-2.5 text-xs font-semibold text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>Sign Out</span>}
            </button>
          </>
        ) : (
          <Link
            href="/login"
            onClick={onMobileClose}
            className="flex w-full items-center justify-center sm:justify-start gap-2 rounded-full bg-[#9C8CB9]/15 px-3.5 py-2.5 text-xs font-bold text-[#4B3F6E] hover:bg-[#9C8CB9]/25 transition-colors"
          >
            <LogIn className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Login to Unlock Features</span>}
          </Link>
        )}
      </div>
    </aside>
  );
}
