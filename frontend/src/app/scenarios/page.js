"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { SCENARIOS, SCENARIO_CATEGORIES } from "@/data/scenarios";
import api from "@/lib/api";
import {
  Search,
  Clock,
  Play,
  CheckCircle2,
  Sparkles,
  Bot,
  User,
  ArrowRight,
} from "lucide-react";

const DURATIONS = [
  { label: "1 min", value: 60 },
  { label: "2 mins", value: 120 },
  { label: "3 mins", value: 180 },
  { label: "5 mins", value: 300 },
];

const LANGUAGES = ["English", "Hindi", "Marathi", "Hinglish"];
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

function ScenariosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { error: toastError, success: toastSuccess } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  // Modal configuration state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeScenario, setActiveScenario] = useState(null);
  const [targetDuration, setTargetDuration] = useState(180);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [difficultyLevel, setDifficultyLevel] = useState("Intermediate");
  const [practiceMode, setPracticeMode] = useState("solo_practice");
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  // Open modal automatically if a scenario id is passed in the URL (e.g. ?selected=job-interview)
  useEffect(() => {
    const preselectedId = searchParams.get("selected");
    if (preselectedId) {
      const match = SCENARIOS.find((item) => item.id === preselectedId);
      if (match) {
        openConfigModal(match);
      }
    }
  }, [searchParams]);

  function openConfigModal(scenario) {
    setActiveScenario(scenario);
    setDifficultyLevel(scenario.difficulty);
    setTargetDuration(scenario.estimatedDurationMinutes * 60);
    setIsModalOpen(true);
  }

  // Create a real session in MongoDB and open the Recording Studio
  async function handleLaunchSession() {
    if (!activeScenario) return;

    setIsCreatingSession(true);
    try {
      const res = await api.post("/api/sessions", {
        scenario: activeScenario.title,
        scenarioCategory: activeScenario.category,
        difficulty: difficultyLevel,
        language: selectedLanguage,
        targetDuration,
        mode: practiceMode,
        notes: activeScenario.suggestedPrompt,
      });

      const session = res.data?.data?.session;
      if (session?._id) {
        toastSuccess(`Launching ${activeScenario.title}...`);
        setIsModalOpen(false);
        router.push(`/practice/${session._id}`);
      }
    } catch (err) {
      toastError(err.userMessage || "Failed to start practice session.");
    } finally {
      setIsCreatingSession(false);
    }
  }

  // Filter scenarios by search text, category, and difficulty
  const filteredScenarios = SCENARIOS.filter((sc) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      sc.title.toLowerCase().includes(query) ||
      sc.description.toLowerCase().includes(query) ||
      sc.communicationObjectives.some((obj) => obj.toLowerCase().includes(query));

    const matchesCategory = activeCategory === "All" || sc.category === activeCategory;
    const matchesDifficulty =
      selectedDifficulty === "All" || sc.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  return (
    <AppLayout>
      <div className="space-y-8 pb-12">
        {/* Curved Header Card */}
        <div className="p-7 rounded-[2.25rem] bg-white border border-[#E8E3EC] shadow-xs">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#4B3F6E]">
            Practice Scenarios
          </h1>
          <p className="text-xs sm:text-sm text-[#6C5F8D] mt-1">
            Pick a realistic conversation scenario. Customize duration, difficulty, and language before entering the studio.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9C8CB9]" />
            <input
              type="text"
              placeholder="Search scenarios, objectives, or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full pl-11 pr-4 rounded-full border border-[#DCD7D5] bg-white text-xs text-[#2D2545] placeholder:text-[#9C8CB9] focus:outline-none focus:ring-2 focus:ring-[#6C5F8D]/25 focus:border-[#6C5F8D] shadow-xs transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 bg-[#F4F1F8] p-1.5 rounded-full">
              {SCENARIO_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? "bg-white text-[#4B3F6E] shadow-xs"
                      : "text-[#6C5F8D] hover:text-[#4B3F6E]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="h-10 px-4 rounded-full border border-[#DCD7D5] bg-white text-xs font-bold text-[#4B3F6E] focus:outline-none focus:ring-2 focus:ring-[#6C5F8D]/25 cursor-pointer shadow-xs"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Scenario Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScenarios.map((sc) => (
            <Card
              key={sc.id}
              className="flex flex-col justify-between hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        sc.difficulty === "Beginner"
                          ? "success"
                          : sc.difficulty === "Advanced"
                          ? "purple"
                          : "secondary"
                      }
                    >
                      {sc.difficulty}
                    </Badge>
                    <span className="text-xs font-semibold text-[#6C5F8D]">
                      {sc.category}
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-[#6C5F8D] font-mono">
                    <Clock className="h-3.5 w-3.5" />
                    {sc.estimatedDurationMinutes}m
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#4B3F6E] mb-1.5">
                  {sc.title}
                </h3>
                <p className="text-xs text-[#6C5F8D] line-clamp-2 mb-4 leading-relaxed">
                  {sc.description}
                </p>

                <div className="space-y-1.5 pt-3 border-t border-[#F4F1F8]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9C8CB9] block">
                    Communication Objectives:
                  </span>
                  {sc.communicationObjectives.map((obj, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-[#2D2545]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] mt-0.5 shrink-0" />
                      <span className="line-clamp-1">{obj}</span>
                    </div>
                  ))}
                </div>
              </CardContent>

              <div className="p-6 pt-0">
                <Button
                  onClick={() => openConfigModal(sc)}
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                >
                  <Play className="h-3.5 w-3.5 text-[#6C5F8D]" />
                  <span>Configure & Practice</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Session Configuration Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={activeScenario?.title || "Configure Practice Session"}
          description={activeScenario?.description}
          maxWidth="lg"
        >
          {activeScenario && (
            <div className="space-y-5">
              {/* Practice Mode Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
                  Select Practice Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPracticeMode("solo_practice")}
                    className={`flex items-start gap-3 p-4 rounded-3xl border text-left transition-all cursor-pointer ${
                      practiceMode === "solo_practice"
                        ? "border-[#6C5F8D] bg-[#9C8CB9]/15"
                        : "border-[#DCD7D5] hover:bg-[#FAF8FC]"
                    }`}
                  >
                    <div className="rounded-2xl bg-white p-2.5 text-[#4B3F6E] shadow-xs border border-[#E8E3EC]">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#4B3F6E]">
                        Solo Practice Studio
                      </h4>
                      <p className="text-[11px] text-[#6C5F8D] mt-0.5">
                        Speak uninterrupted with live visual and audio telemetry.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPracticeMode("ai_partner")}
                    className={`flex items-start gap-3 p-4 rounded-3xl border text-left transition-all cursor-pointer ${
                      practiceMode === "ai_partner"
                        ? "border-[#6C5F8D] bg-[#9C8CB9]/15"
                        : "border-[#DCD7D5] hover:bg-[#FAF8FC]"
                    }`}
                  >
                    <div className="rounded-2xl bg-white p-2.5 text-[#4B3F6E] shadow-xs border border-[#E8E3EC]">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#4B3F6E]">
                        Interactive AI Partner
                      </h4>
                      <p className="text-[11px] text-[#6C5F8D] mt-0.5">
                        Roleplay conversation with contextual follow-up questions.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Duration Pills */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
                  Session Duration
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DURATIONS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTargetDuration(item.value)}
                      className={`py-2.5 px-3 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                        targetDuration === item.value
                          ? "border-[#6C5F8D] bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-sm"
                          : "border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language Pills */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
                  Speech & Transcription Language
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLanguage(lang)}
                      className={`py-2.5 px-3 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                        selectedLanguage === lang
                          ? "border-[#6C5F8D] bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-sm"
                          : "border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC]"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty Pills */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficultyLevel(diff)}
                      className={`py-2.5 px-3 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                        difficultyLevel === diff
                          ? "border-[#6C5F8D] bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-sm"
                          : "border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC]"
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Preview Box */}
              <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC] text-xs">
                <span className="font-bold text-[#4B3F6E] block mb-1">
                  Scenario Prompt:
                </span>
                <p className="text-[#6C5F8D] italic">
                  &ldquo;{activeScenario.suggestedPrompt}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F4F1F8]">
                <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="md"
                  isLoading={isCreatingSession}
                  onClick={handleLaunchSession}
                  className="gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Launch Practice Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AppLayout>
  );
}

export default function ScenariosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC]">
          <p className="text-xs font-semibold text-[#6C5F8D]">Loading scenarios...</p>
        </div>
      }
    >
      <ScenariosContent />
    </Suspense>
  );
}
