"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import {
  Sparkles,
  Menu,
  X,
  ArrowRight,
  LogOut,
  Mic,
  LayoutDashboard,
  TrendingUp,
  Settings,
} from "lucide-react";

// Top Navigation Bar
// When NOT logged in: shows Login & Sign Up buttons on the right
// When logged in: hides Login & Sign Up and shows Start Practice, User Pill & Sign Out
export function Navbar({ onOpenMobileSidebar, showSidebarToggle = false }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  function getInitials(name) {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  const navLinks = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Scenarios", href: "/scenarios", icon: Mic },
    { label: "Progress", href: "/progress", icon: TrendingUp },
    { label: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-[#E8E3EC] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Sidebar Toggle + Brand Logo */}
        <div className="flex items-center gap-3">
          {showSidebarToggle && (
            <button
              onClick={onOpenMobileSidebar}
              className="lg:hidden rounded-full p-2 text-[#6C5F8D] hover:bg-[#FAF8FC] cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C5F8D] to-[#4B3F6E] text-white shadow-md shadow-[#6C5F8D]/25 group-hover:scale-105 transition-transform">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-[#4B3F6E]">
                Speak<span className="text-[#9C8CB9]">Up</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#6C5F8D] -mt-1">
                AI Communication Coach
              </span>
            </div>
          </Link>
        </div>

        {/* Center Navigation Pills */}
        <div className="hidden md:flex items-center gap-1.5 rounded-full bg-[#FAF8FC] border border-[#E8E3EC] px-2 py-1.5 text-xs font-bold">
          {navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-full transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-xs"
                    : "text-[#6C5F8D] hover:bg-white hover:text-[#4B3F6E]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right Side: Login & Sign Up ONLY when not logged in */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2.5">
              <Link href="/scenarios">
                <Button size="sm" className="gap-1.5">
                  <Mic className="h-3.5 w-3.5" />
                  <span>Start Practice</span>
                </Button>
              </Link>

              <Link
                href="/settings"
                className="flex items-center gap-2 rounded-full border border-[#E8E3EC] bg-[#FAF8FC] pl-1.5 pr-3.5 py-1 hover:border-[#9C8CB9] transition-colors"
                title="Account Settings"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6C5F8D] text-[11px] font-bold text-white">
                  {getInitials(user.name)}
                </div>
                <span className="text-xs font-bold text-[#4B3F6E]">
                  {user.name.split(" ")[0]}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-full p-2 text-[#6C5F8D] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="gap-1.5">
                  <span>Sign Up</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button when logged out */}
        {!user && (
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden rounded-full p-2.5 text-[#6C5F8D] hover:text-[#4B3F6E] hover:bg-[#FAF8FC] transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        )}
      </div>

      {/* Mobile Dropdown when logged out */}
      {!user && mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E8E3EC] bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg rounded-b-3xl">
          <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
            <Button variant="outline" className="w-full mb-2">
              Login
            </Button>
          </Link>
          <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
            <Button className="w-full">Sign Up</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}
