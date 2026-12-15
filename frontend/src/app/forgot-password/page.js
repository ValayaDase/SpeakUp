"use client";

import React, { useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sparkles, ArrowLeft, CheckCircle2 } from "lucide-react";

// Forgot password page
export default function ForgotPasswordPage() {
  const { success } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await api.post("/api/auth/forgot-password", { email });
      setSubmitted(true);
      success("Reset instructions generated.");
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#FAF8FC] px-4 py-12 overflow-hidden">
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#BA96C1]/20 curved-blob blur-3xl pointer-events-none" />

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
            Reset Password
          </h1>
          <p className="mt-1 text-xs text-[#6C5F8D]">
            Enter your email and we&apos;ll send instructions to restore your account
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#F0FDF4] border border-[#DCFCE7] p-5 text-center">
              <CheckCircle2 className="h-9 w-9 text-[#16A34A] mx-auto mb-2" />
              <h3 className="text-sm font-bold text-[#166534]">
                Instructions Dispatched
              </h3>
              <p className="text-xs text-[#15803D] mt-1.5 leading-relaxed font-medium">
                If an account exists for <strong className="font-mono text-[#166534]">{email}</strong>, password reset instructions have been generated.
              </p>
            </div>

            <Link href="/login" className="block w-full">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Sign In</span>
              </Button>
            </Link>
          </div>
        ) : (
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

            <Button type="submit" isLoading={loading} className="w-full">
              <span>Send Reset Instructions</span>
            </Button>

            <div className="pt-4 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs text-[#6C5F8D] hover:text-[#4B3F6E] hover:underline font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
