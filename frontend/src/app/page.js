"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatTime, formatDate } from "@/lib/utils";
import { SCENARIOS } from "@/data/scenarios";
import api from "@/lib/api";
import {
  Mic,
  Clock,
  Play,
  Activity,
  Layers,
  ArrowRight,
  Sparkles,
  BarChart3,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

// Main Page ("/") — Opens directly into the full SpeakUp Workspace!
// Login & Sign Up appear in the top Navbar when logged out (and disappear after login).
// Clicking any action while logged out guides the user to log in first.
export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { info } = useToast();

  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [currentDate, setCurrentDate] = useState("Today");

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentDate(
        new Date().toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        })
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Load real user metrics & sessions once logged in
  useEffect(() => {
    if (!user) return;

    async function fetchDashboardData() {
      try {
        setLoading(true);
        const [sessionsRes, progressRes] = await Promise.all([
          api.get("/api/sessions?limit=6"),
          api.get("/api/users/progress"),
        ]);

        if (sessionsRes.data?.data?.sessions) {
          setSessions(sessionsRes.data.data.sessions);
        }
        if (progressRes.data?.data) {
          setProgressData(progressRes.data.data);
        }
      } catch (err) {
        console.warn("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [user]);

  // Require login before accessing interactive functions
  function handleProtectedAction(targetUrl) {
    if (!user) {
      info("Please login to access SpeakUp practice features.");
      router.push("/login");
      return;
    }
    router.push(targetUrl);
  }

  const visibleSessions = user ? sessions : [];
  const visibleProgress = user ? progressData : null;

  const totalSessions = visibleProgress?.totalSessions ?? visibleSessions.length;
  const totalSpeakingSeconds = visibleProgress?.totalSpeakingTimeSeconds ?? 0;
  const timelineData = visibleProgress?.timelineData || [];
  const recommendedScenarios = SCENARIOS.slice(0, 3);

  const avgPace =
    timelineData.length > 0
      ? Math.round(
          timelineData.reduce((sum, item) => sum + (item.wordsPerMinute || 0), 0) /
            timelineData.length
        )
      : null;

  const avgClarity =
    timelineData.length > 0
      ? Math.round(
          timelineData.reduce((sum, item) => sum + (item.clarityScore || 75), 0) /
            timelineData.length
        )
      : null;

  return (
    <AppLayout allowPublicView={true}>
      <div className="space-y-8 pb-10">
        {/* Curved Purple Welcome Banner */}
        <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-7 sm:p-8 rounded-[2.25rem] border border-[#E8E3EC] bg-gradient-to-br from-white via-[#FAF8FC] to-[#9C8CB9]/15 shadow-sm">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#BA96C1]/20 curved-blob pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="rounded-full bg-[#9C8CB9]/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#4B3F6E]">
                Personal Workspace
              </span>
              <span className="text-[#DCD7D5]">•</span>
              <span className="text-xs text-[#6C5F8D] font-semibold">
                {currentDate}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#4B3F6E]">
              {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Welcome to SpeakUp"}
            </h1>
            <p className="text-xs sm:text-sm text-[#6C5F8D] mt-1">
              {user
                ? "Your personal AI communication coach is ready. Pick a scenario or review your recent progress."
                : "Your personal AI communication coach. Sign in from the top bar to record, analyze, and track your progress."}
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <Button
              size="md"
              className="gap-2"
              onClick={() => handleProtectedAction("/scenarios")}
            >
              <Mic className="h-4 w-4" />
              <span>Start Practice</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Stat Highlight Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[#6C5F8D] mb-2">
                <span className="text-xs font-semibold">Practice Sessions</span>
                <div className="rounded-2xl bg-[#9C8CB9]/20 p-2.5 text-[#4B3F6E]">
                  <Layers className="h-4 w-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#4B3F6E]">
                {loading ? "..." : totalSessions}
              </div>
              <p className="text-xs text-[#6C5F8D] mt-1">
                {user
                  ? totalSessions === 0
                    ? "Begin your first session"
                    : "Recorded in database"
                  : "Login to track sessions"}
              </p>
            </CardContent>
          </Card>

          <Card className="hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[#6C5F8D] mb-2">
                <span className="text-xs font-semibold">Total Speaking Time</span>
                <div className="rounded-2xl bg-[#BA96C1]/25 p-2.5 text-[#4B3F6E]">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#4B3F6E]">
                {loading ? "..." : formatTime(totalSpeakingSeconds)}
              </div>
              <p className="text-xs text-[#6C5F8D] mt-1">Cumulative vocal practice</p>
            </CardContent>
          </Card>

          <Card className="hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[#6C5F8D] mb-2">
                <span className="text-xs font-semibold">Avg Speaking Pace</span>
                <div className="rounded-2xl bg-[#DCD7D5]/60 p-2.5 text-[#4B3F6E]">
                  <Activity className="h-4 w-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#4B3F6E]">
                {avgPace ? `${avgPace} WPM` : "-- WPM"}
              </div>
              <p className="text-xs text-[#6C5F8D] mt-1">Optimal target: 125-155 WPM</p>
            </CardContent>
          </Card>

          <Card className="hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[#6C5F8D] mb-2">
                <span className="text-xs font-semibold">Average Clarity Score</span>
                <div className="rounded-2xl bg-[#9C8CB9]/20 p-2.5 text-[#6C5F8D]">
                  <Sparkles className="h-4 w-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#4B3F6E]">
                {avgClarity ? `${avgClarity} / 100` : "-- / 100"}
              </div>
              <p className="text-xs text-[#6C5F8D] mt-1">Speech & filler balance</p>
            </CardContent>
          </Card>
        </div>

        {/* Curved Speaking Pace Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Speaking Cadence Trends</CardTitle>
              <CardDescription>
                Chronological pace (WPM) across your practice recordings
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => handleProtectedAction("/progress")}
            >
              <span>Detailed Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            {timelineData.length >= 2 ? (
              <div className="h-60 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="purpleCadenceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9C8CB9" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#BA96C1" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E3EC" />
                    <XAxis dataKey="date" stroke="#6C5F8D" fontSize={11} tickLine={false} />
                    <YAxis stroke="#6C5F8D" fontSize={11} tickLine={false} domain={[60, 200]} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="rounded-2xl bg-white p-3 text-xs border border-[#E8E3EC] shadow-xl">
                              <p className="font-bold text-[#4B3F6E]">{data.scenario}</p>
                              <p className="text-[#6C5F8D] font-bold mt-0.5">
                                {data.wordsPerMinute} WPM
                              </p>
                              <p className="text-[#9C8CB9] text-[10px] mt-0.5">{data.date}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="wordsPerMinute"
                      stroke="#6C5F8D"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#purpleCadenceGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-44 flex-col items-center justify-center rounded-3xl border border-dashed border-[#DCD7D5] bg-[#FAF8FC] p-6 text-center">
                <BarChart3 className="h-8 w-8 text-[#9C8CB9] mb-2 stroke-[1.5]" />
                <h4 className="text-xs font-bold text-[#4B3F6E]">
                  {user
                    ? "Pace trend chart activates after 2 sessions"
                    : "Sign in & record 2 sessions to view your pace trend"}
                </h4>
                <p className="text-xs text-[#6C5F8D] max-w-sm mt-1">
                  Complete practice recordings to visualize your speaking pace curve over time.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sessions & Recommended Scenarios */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-[#4B3F6E]">
                Recent Practice Sessions
              </h2>
              <button
                onClick={() => handleProtectedAction("/scenarios")}
                className="text-xs font-bold text-[#6C5F8D] hover:text-[#4B3F6E] hover:underline cursor-pointer"
              >
                New Practice +
              </button>
            </div>

            {visibleSessions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-[#9C8CB9]/20 text-[#4B3F6E] mb-4">
                    <Mic className="h-7 w-7" />
                  </div>
                  <h3 className="text-base font-bold text-[#4B3F6E]">
                    {user
                      ? "No practice sessions recorded yet"
                      : "Start practicing with your AI Coach"}
                  </h3>
                  <p className="text-xs text-[#6C5F8D] max-w-sm mt-1 mb-6 leading-relaxed">
                    {user
                      ? "Select a scenario from the library, turn on your camera and microphone, and get personalized feedback."
                      : "Login or create an account to record practice sessions, run visual & speech analysis, and track improvement."}
                  </p>
                  <Button
                    size="md"
                    className="gap-2"
                    onClick={() => handleProtectedAction("/scenarios")}
                  >
                    <Play className="h-4 w-4" />
                    <span>{user ? "Start Your First Practice" : "Login & Start Practicing"}</span>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {visibleSessions.map((item) => (
                  <Card key={item._id} className="hover:border-[#9C8CB9] hover:shadow-md transition-all">
                    <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#4B3F6E]">
                            {item.scenario}
                          </span>
                          <Badge variant={item.status === "analyzed" ? "success" : "secondary"}>
                            {item.status}
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {item.difficulty}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-[#6C5F8D]">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#9C8CB9]" />
                            {formatDate(item.createdAt)}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#9C8CB9]" />
                            {formatTime(item.duration || item.targetDuration)}
                          </span>
                          {item.analysis?.speechMetrics?.wordsPerMinute > 0 && (
                            <>
                              <span>•</span>
                              <span className="text-[#16A34A] font-mono font-bold">
                                {item.analysis.speechMetrics.wordsPerMinute} WPM
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.status === "analyzed" ? (
                          <Link href={`/analysis/${item._id}`}>
                            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                              <Sparkles className="h-3.5 w-3.5 text-[#6C5F8D]" />
                              <span>View Report</span>
                            </Button>
                          </Link>
                        ) : (
                          <Link href={`/practice/${item._id}`}>
                            <Button size="sm" className="gap-1.5 text-xs">
                              <Play className="h-3.5 w-3.5" />
                              <span>Continue</span>
                            </Button>
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Scenarios */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#4B3F6E] px-1">
              Recommended Scenarios
            </h2>

            <div className="space-y-3">
              {recommendedScenarios.map((sc) => (
                <Card key={sc.id} className="p-5 flex flex-col justify-between hover:border-[#9C8CB9] transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="purple" className="text-[10px]">
                        {sc.category}
                      </Badge>
                      <span className="text-xs text-[#6C5F8D] font-mono">
                        {sc.estimatedDurationMinutes}m
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-[#4B3F6E]">{sc.title}</h4>
                    <p className="text-xs text-[#6C5F8D] mt-1 line-clamp-2">
                      {sc.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F4F1F8]">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs gap-1.5"
                      onClick={() => handleProtectedAction(`/scenarios?selected=${sc.id}`)}
                    >
                      <Play className="h-3 w-3 text-[#6C5F8D]" />
                      <span>Launch Session</span>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
