"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatTime } from "@/lib/utils";
import api from "@/lib/api";
import { Activity, Mic, Sparkles, Filter, Loader2 } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

// Progress Tracking & Analytics Page
export default function ProgressPage() {
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState(null);
  const [selectedScenarioFilter, setSelectedScenarioFilter] = useState("All");

  useEffect(() => {
    async function loadProgress() {
      try {
        setLoading(true);
        const res = await api.get("/api/users/progress");
        if (res.data?.data) {
          setProgressData(res.data.data);
        }
      } catch (err) {
        console.warn("Error fetching progress data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#6C5F8D]" />
            <p className="text-xs font-semibold text-[#6C5F8D]">
              Loading your session progress...
            </p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const timelineData = progressData?.timelineData || [];
  const scenarioPerformance = progressData?.scenarioPerformance || [];
  const totalSessions = progressData?.totalSessions || 0;
  const totalSpeakingSeconds = progressData?.totalSpeakingTimeSeconds || 0;
  const latestAnalysis = progressData?.latestAnalysis || null;
  const previousAnalysis = progressData?.previousAnalysis || null;

  const filteredTimeline =
    selectedScenarioFilter === "All"
      ? timelineData
      : timelineData.filter((item) => item.scenario === selectedScenarioFilter);

  const scenarioNames = Array.from(new Set(timelineData.map((item) => item.scenario)));

  const avgWpm =
    timelineData.length > 0
      ? Math.round(
          timelineData.reduce((sum, item) => sum + (item.wordsPerMinute || 0), 0) /
            timelineData.length
        )
      : null;

  const avgFillers =
    timelineData.length > 0
      ? (
          timelineData.reduce((sum, item) => sum + (item.fillerCount || 0), 0) /
          timelineData.length
        ).toFixed(1)
      : null;

  return (
    <AppLayout>
      <div className="space-y-8 pb-16">
        {/* Curved Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-7 rounded-[2.25rem] border border-[#E8E3EC] bg-white shadow-xs">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#4B3F6E]">
              Communication Progress & Analytics
            </h1>
            <p className="text-xs sm:text-sm text-[#6C5F8D] mt-1">
              Objective trends measured across your practice sessions.
            </p>
          </div>

          <Link href="/scenarios">
            <Button size="sm" className="gap-2">
              <Mic className="h-4 w-4" />
              <span>Record New Session</span>
            </Button>
          </Link>
        </div>

        {/* Summary Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5">
              <span className="text-xs text-[#6C5F8D] font-semibold">Recorded Sessions</span>
              <div className="text-3xl font-extrabold text-[#4B3F6E] mt-1">{totalSessions}</div>
              <p className="text-xs text-[#9C8CB9] mt-1">Complete practice takes</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <span className="text-xs text-[#6C5F8D] font-semibold">Total Speaking Time</span>
              <div className="text-3xl font-extrabold text-[#4B3F6E] mt-1">
                {formatTime(totalSpeakingSeconds)}
              </div>
              <p className="text-xs text-[#9C8CB9] mt-1">Cumulative voice practice</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <span className="text-xs text-[#6C5F8D] font-semibold">Cadence Stability</span>
              <div className="text-3xl font-extrabold text-[#4B3F6E] mt-1">
                {avgWpm ? `${avgWpm} WPM` : "--"}
              </div>
              <p className="text-xs text-[#9C8CB9] mt-1">Target: 125-155 WPM</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <span className="text-xs text-[#6C5F8D] font-semibold">Avg Filler Words</span>
              <div className="text-3xl font-extrabold text-[#4B3F6E] mt-1">
                {avgFillers || "--"}
              </div>
              <p className="text-xs text-[#9C8CB9] mt-1">Per practice session</p>
            </CardContent>
          </Card>
        </div>

        {/* Previous vs Latest Session Comparison */}
        {latestAnalysis && previousAnalysis && (
          <Card className="bg-gradient-to-br from-[#9C8CB9]/15 via-white to-[#BA96C1]/15 border-[#9C8CB9]/40">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#6C5F8D]" />
                    <span>Session Comparison: Previous vs. Latest Take</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Comparing consecutive practice sessions
                  </CardDescription>
                </div>
                <Badge variant="purple" className="text-[10px]">
                  Delta Analysis
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
                  <span className="text-[#6C5F8D] text-xs font-semibold block">Speaking Pace</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-extrabold font-mono text-[#4B3F6E]">
                      {latestAnalysis.speechMetrics?.wordsPerMinute || 0} WPM
                    </span>
                    <span className="text-xs text-[#9C8CB9] line-through font-mono">
                      {previousAnalysis.speechMetrics?.wordsPerMinute || 0} WPM
                    </span>
                  </div>
                  <span className="text-xs text-[#6C5F8D] font-semibold mt-1 block">
                    {Math.abs(
                      (latestAnalysis.speechMetrics?.wordsPerMinute || 0) -
                        (previousAnalysis.speechMetrics?.wordsPerMinute || 0)
                    )}{" "}
                    WPM shift
                  </span>
                </div>

                <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
                  <span className="text-[#6C5F8D] text-xs font-semibold block">Filler Words</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-extrabold font-mono text-[#4B3F6E]">
                      {latestAnalysis.speechMetrics?.fillerWords?.totalCount || 0}
                    </span>
                    <span className="text-xs text-[#9C8CB9] line-through font-mono">
                      {previousAnalysis.speechMetrics?.fillerWords?.totalCount || 0}
                    </span>
                  </div>
                  <span className="text-xs text-[#16A34A] font-semibold mt-1 block">
                    {(latestAnalysis.speechMetrics?.fillerWords?.totalCount || 0) <=
                    (previousAnalysis.speechMetrics?.fillerWords?.totalCount || 0)
                      ? "Reduced verbal fillers"
                      : "Slight filler increase"}
                  </span>
                </div>

                <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
                  <span className="text-[#6C5F8D] text-xs font-semibold block">Clarity Score</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-extrabold font-mono text-[#16A34A]">
                      {latestAnalysis.speechMetrics?.clarityScore || 75}/100
                    </span>
                    <span className="text-xs text-[#9C8CB9] line-through font-mono">
                      {previousAnalysis.speechMetrics?.clarityScore || 75}/100
                    </span>
                  </div>
                  <span className="text-xs text-[#6C5F8D] font-medium mt-1 block">
                    Posture: {latestAnalysis.visualMetrics?.postureStabilityScore || 75}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filter Bar */}
        {scenarioNames.length > 0 && (
          <div className="flex items-center gap-2.5">
            <Filter className="h-4 w-4 text-[#6C5F8D]" />
            <span className="text-xs font-bold text-[#4B3F6E]">Filter by Scenario:</span>
            <select
              value={selectedScenarioFilter}
              onChange={(e) => setSelectedScenarioFilter(e.target.value)}
              className="h-10 px-4 rounded-full border border-[#DCD7D5] bg-white text-xs font-bold text-[#4B3F6E] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#6C5F8D]/25 cursor-pointer"
            >
              <option value="All">All Scenarios ({timelineData.length} takes)</option>
              {scenarioNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Curved Recharts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#6C5F8D]" />
                <span>Speaking Cadence Trend (WPM)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Target conversational pace is 125-155 words per minute
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredTimeline.length > 0 ? (
                <div className="h-64 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                                <p className="text-[#6C5F8D] font-bold mt-0.5">{data.wordsPerMinute} WPM</p>
                                <p className="text-[#9C8CB9] text-[10px] mt-0.5">{data.date}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="wordsPerMinute"
                        stroke="#6C5F8D"
                        strokeWidth={3}
                        dot={{ fill: "#4B3F6E", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-xs text-[#6C5F8D]">
                  No session points available
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Mic className="h-4 w-4 text-[#BA96C1]" />
                <span>Filler Word Frequency Trend</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Tracking verbal fillers (&apos;um&apos;, &apos;uh&apos;, &apos;like&apos;)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredTimeline.length > 0 ? (
                <div className="h-64 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E3EC" />
                      <XAxis dataKey="date" stroke="#6C5F8D" fontSize={11} tickLine={false} />
                      <YAxis stroke="#6C5F8D" fontSize={11} tickLine={false} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="rounded-2xl bg-white p-3 text-xs border border-[#E8E3EC] shadow-xl">
                                <p className="font-bold text-[#4B3F6E]">{data.scenario}</p>
                                <p className="text-[#9C8CB9] font-bold mt-0.5">{data.fillerCount} Fillers</p>
                                <p className="text-[#6C5F8D] text-[10px] mt-0.5">{data.date}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="fillerCount" fill="#BA96C1" radius={[12, 12, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-xs text-[#6C5F8D]">
                  No session points available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Scenario-Wise Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Scenario-Wise Performance Summary</CardTitle>
            <CardDescription className="text-xs">
              Calculated directly from your saved analysis reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            {scenarioPerformance.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-[#E8E3EC] text-[#6C5F8D] font-bold">
                    <tr>
                      <th className="py-3 pr-4">Scenario</th>
                      <th className="py-3 px-4 text-center">Sessions</th>
                      <th className="py-3 px-4 text-center">Avg Cadence</th>
                      <th className="py-3 px-4 text-center">Avg Fillers</th>
                      <th className="py-3 px-4 text-center">Clarity Index</th>
                      <th className="py-3 pl-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F1F8]">
                    {scenarioPerformance.map((sc) => (
                      <tr key={sc.scenario} className="hover:bg-[#FAF8FC]">
                        <td className="py-3.5 pr-4 font-bold text-[#4B3F6E]">{sc.scenario}</td>
                        <td className="py-3.5 px-4 text-center font-mono font-medium">{sc.count}</td>
                        <td className="py-3.5 px-4 text-center font-mono text-[#16A34A] font-bold">
                          {sc.avgWpm} WPM
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono text-[#D97706] font-bold">
                          {sc.avgFillers}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono font-medium">
                          {sc.avgClarity} / 100
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <Link href={`/scenarios?selected=${sc.scenario.toLowerCase().replace(/\s+/g, "-")}`}>
                            <Button variant="ghost" size="sm" className="text-xs">
                              Practice Drill
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[#6C5F8D]">
                Complete practice sessions to view scenario-wise performance.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
