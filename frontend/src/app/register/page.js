"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sparkles, ArrowRight, ShieldCheck, Check } from "lucide-react";

const GOALS_LIST = [
  "Job & HR Interviews",
  "Technical System Design",
  "Public Speaking & Keynotes",
  "Business & Stakeholder Presentations",
  "Group Discussions & Meetings",
  "Casual Conversation & Social Ease",
  "Storytelling & Debates",
  "YouTube & Video Creation",
];

const LANGUAGES = ["English", "Hindi", "Marathi", "Hinglish"];

// Registration page
export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { success, error: toastError } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [selectedGoals, setSelectedGoals] = useState([
    "Job & HR Interviews",
    "Public Speaking & Keynotes",
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function toggleGoal(goal) {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((item) => item !== goal) : [...prev, goal]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");

    if (!name || !email || !password) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await register({
        name,
        email,
        password,
        confirmPassword,
        preferredLanguage,
        communicationGoals: selectedGoals,
      });
      success("Account created successfully! Welcome to SpeakUp.");
      router.push("/");
    } catch (err) {
      const msg = err.userMessage || "Failed to create account. Please try again.";
      setErrorMessage(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#FAF8FC] px-4 py-12 overflow-hidden">
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#BA96C1]/20 curved-blob blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#9C8CB9]/20 curved-blob blur-3xl pointer-events-none" />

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

      <div className="relative z-10 w-full max-w-xl rounded-[2.25rem] border border-[#E8E3EC] bg-white p-8 sm:p-10 shadow-xl shadow-[#4B3F6E]/8">
        <div className="text-center mb-7">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#4B3F6E]">
            Create Your SpeakUp Profile
          </h1>
          <p className="mt-1 text-xs text-[#6C5F8D]">
            Set up your personalized AI communication coaching workspace
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-xs text-[#991B1B] font-semibold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. Maya Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Password (min 6 chars)"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
              Primary Practice Language
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  type="button"
                  key={lang}
                  onClick={() => setPreferredLanguage(lang)}
                  className={`flex items-center justify-center py-2.5 px-3 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                    preferredLanguage === lang
                      ? "border-[#6C5F8D] bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-sm"
                      : "border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC]"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
              Select Your Communication Goals
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GOALS_LIST.map((goal) => {
                const isSelected = selectedGoals.includes(goal);
                return (
                  <button
                    type="button"
                    key={goal}
                    onClick={() => toggleGoal(goal)}
                    className={`flex items-center justify-between px-4 py-3 rounded-2xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#6C5F8D] bg-[#9C8CB9]/15 text-[#4B3F6E]"
                        : "border-[#DCD7D5] bg-white text-[#6C5F8D] hover:bg-[#FAF8FC]"
                    }`}
                  >
                    <span>{goal}</span>
                    <div
                      className={`h-4 w-4 rounded-full flex items-center justify-center border ${
                        isSelected
                          ? "bg-[#6C5F8D] border-[#6C5F8D] text-white"
                          : "border-[#DCD7D5]"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <Button type="submit" isLoading={loading} className="w-full mt-4">
            <span>Create Account & Start Practicing</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#F4F1F8] text-center text-xs text-[#6C5F8D]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#4B3F6E] hover:underline">
            Sign in
          </Link>
        </div>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-2 text-xs text-[#6C5F8D] font-medium">
        <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
        <span>Your recordings remain private and under your control</span>
      </div>
    </div>
  );
}
