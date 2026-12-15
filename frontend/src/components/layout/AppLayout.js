"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { X, Sparkles } from "lucide-react";

// Main Application Layout
// Shows the Navbar + Sidebar + Page Content directly on "/" (allowPublicView = true).
// All inner functional pages require authentication and redirect to /login if not signed in.
export function AppLayout({ children, allowPublicView = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Redirect unauthenticated users to /login for protected pages
  useEffect(() => {
    if (!loading && !user && !allowPublicView) {
      router.push("/login");
    }
  }, [user, loading, allowPublicView, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#FAF8FC]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-[#6C5F8D] to-[#4B3F6E] text-white shadow-lg shadow-[#6C5F8D]/30">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <p className="text-xs font-semibold text-[#6C5F8D]">Loading SpeakUp...</p>
        </div>
      </div>
    );
  }

  if (!user && !allowPublicView) {
    return null;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAF8FC] text-[#2D2545]">
      {/* Top Navbar (Shows Login & Sign Up ONLY when not logged in) */}
      <Navbar
        showSidebarToggle={true}
        onOpenMobileSidebar={() => setMobileMenuOpen(true)}
      />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div
          className={`hidden lg:block fixed top-16 bottom-0 left-0 z-30 transition-all duration-200 ${
            sidebarCollapsed ? "w-20" : "w-64"
          }`}
        >
          <Sidebar
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#4B3F6E]/30 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-64 bg-white shadow-2xl rounded-r-3xl overflow-hidden">
              <div className="absolute top-4 right-3 z-20">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full text-[#6C5F8D] hover:bg-[#FAF8FC]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <Sidebar onMobileClose={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div
          className={`flex flex-1 flex-col transition-all duration-200 ${
            sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"
          }`}
        >
          <motion.main
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </div>
  );
}
