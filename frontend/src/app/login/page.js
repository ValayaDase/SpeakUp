"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

// Sign In page
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { success, error: toastError } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      success("Welcome back! Taking you to your dashboard...");
      router.push("/");
    } catch (err) {
      const msg = err.userMessage || "Invalid email or password.";
      setErrorMessage(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#FAF8FC] px-4 py-12 overflow-hidden">
      {/* Soft purple decorative blobs */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#BA96C1]/20 curved-blob blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#9C8CB9]/20 curved-blob blur-3xl pointer-events-none" />

      <Link href="/" className="relative z-10 flex items-center gap-2.5 mb-8 group">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C5F8D] to-[#4B3F6E] text-white shadow-md shadow-[#6C5F8D]/25 group-hover:scale-105 transition-transform">
          <Sparkles className="h-6 w-6" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-2xl tracking-tight text-[#4B3F6E]">
            Speak<span className="text-[#9C8CB9]">Up</span>
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#6C5F8D] -mt-1">
            Communication Coach
          </span>
        </div>
      </Link>

      <div className="relative z-10 w-full max-w-md rounded-[2.25rem] border border-[#E8E3EC] bg-white p-8 sm:p-10 shadow-xl shadow-[#4B3F6E]/8">
        <div className="text-center mb-7">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#4B3F6E]">
            Sign in to SpeakUp
          </h1>
          <p className="mt-1 text-xs text-[#6C5F8D]">
            Resume your practice sessions and view progress insights
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-xs text-[#991B1B] font-semibold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <div className="space-y-1">
            <div className="flex items-center justify-between px-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-[#6C5F8D] hover:text-[#4B3F6E] hover:underline font-semibold"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <Button type="submit" isLoading={loading} className="w-full mt-2">
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#F4F1F8] text-center text-xs text-[#6C5F8D]">
          Don&apos;t have an account yet?{" "}
          <Link href="/register" className="font-bold text-[#4B3F6E] hover:underline">
            Create account
          </Link>
        </div>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-2 text-xs text-[#6C5F8D] font-medium">
        <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
        <span>Secure HTTP-only cookie authentication</span>
      </div>
    </div>
  );
}
