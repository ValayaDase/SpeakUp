"use client";

import React, { useEffect, useState, use, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { formatTime, formatDate } from "@/lib/utils";
import api, { API_BASE_URL } from "@/lib/api";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mic,
  Eye,
  Play,
  RotateCcw,
  BookOpen,
  Share2,
  Trash2,
  Loader2,
  Check,
  Video,
} from "lucide-react";

function AnalysisReportContent({ params }) {
  const resolvedParams = use(params);
  const sessionId = resolvedParams.sessionId;
  const router = useRouter();
  const { error: toastError, success: toastSuccess } = useToast();

  const videoPlayerRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [recording, setRecording] = useState(null);
  const [copied, setCopied] = useState(false);

  // Fetch session, recording, and analysis report from the backend
  useEffect(() => {
    async function fetchReport() {
      try {
        setLoading(true);
        const res = await api.get(`/api/sessions/${sessionId}`);
        if (res.data?.data) {
          setSession(res.data.data.session);
          setAnalysis(res.data.data.analysis);
          setRecording(res.data.data.recording);
        }
      } catch (err) {
        toastError(err.userMessage || "Failed to load analysis report.");
      } finally {
        setLoading(false);
      }
    }

    fetchReport();
  }, [sessionId, toastError]);

  function handleCopySummary() {
    if (!analysis?.feedback) return;
    const summaryText = `SpeakUp Analysis for "${session?.scenario}":\n\nSummary: ${analysis.feedback.overallSummary}\n\nNext Objective: ${analysis.feedback.nextPracticeObjective}`;
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    toastSuccess("Feedback summary copied to clipboard.");
    setTimeout(() => setCopied(false), 3000);
  }

  // Jump the video player to a specific second when user clicks a timestamp button
  function handleSeekVideo(timestampSeconds) {
    if (videoPlayerRef.current) {
      videoPlayerRef.current.currentTime = timestampSeconds;
      videoPlayerRef.current.play().catch(() => {});
      toastSuccess(`Jumped video to ${formatTime(timestampSeconds)}`);
    }
  }

  async function handleDeleteSession() {
    if (
      !confirm(
        "Are you sure you want to delete this session and its recording? This cannot be undone."
      )
    ) {
      return;
    }

    try {
      await api.delete(`/api/sessions/${sessionId}`);
      toastSuccess("Session deleted successfully.");
      router.push("/");
    } catch (err) {
      toastError(err.userMessage || "Failed to delete session.");
    }
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#6C5F8D]" />
            <p className="text-xs font-semibold text-[#6C5F8D]">Compiling multimodal report...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!analysis) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-[2rem] border border-[#E8E3EC]">
          <AlertTriangle className="h-10 w-10 text-[#F59E0B] mb-3" />
          <h2 className="text-lg font-bold text-[#4B3F6E]">
            Analysis Report Not Generated Yet
          </h2>
          <p className="text-xs text-[#6C5F8D] max-w-sm mt-1 mb-6">
            Return to the practice studio to record and submit your response.
          </p>
          <Link href={`/practice/${sessionId}`}>
            <Button size="md" className="gap-2">
              <Play className="h-4 w-4" />
              <span>Resume Studio</span>
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const { speechMetrics, visualMetrics, feedback, transcript } = analysis;
  const wpm = speechMetrics?.wordsPerMinute || 0;
  const fillers = speechMetrics?.fillerWords?.totalCount || 0;
  const durationSec = speechMetrics?.speechDuration || session?.duration || 0;

  return (
    <AppLayout>
      <div className="space-y-8 pb-16">
        {/* Curved Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-7 rounded-[2.25rem] border border-[#E8E3EC] bg-white shadow-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="secondary" className="text-[10px]">
                {session?.scenarioCategory || "Professional"}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {session?.difficulty}
              </Badge>
              <span className="text-xs text-[#6C5F8D]">
                Recorded {formatDate(session?.createdAt)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#4B3F6E]">
              Communication Analysis: {session?.scenario}
            </h1>
            <p className="text-xs text-[#6C5F8D] mt-1 font-medium">
              AI Provider:{" "}
              <strong className="text-[#4B3F6E]">
                {feedback?.aiProviderUsed || "SpeakUp Intelligence Engine"}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopySummary} className="gap-1.5 text-xs">
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#16A34A]" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Share Summary"}</span>
            </Button>
            <Link href={`/scenarios?selected=${session?.scenario.toLowerCase().replace(/\s+/g, "-")}`}>
              <Button size="sm" className="gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Practice Again</span>
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDeleteSession}
              className="text-[#EF4444] hover:bg-[#FEF2F2]"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Executive Summary Card */}
        <div className="rounded-[2.25rem] border border-[#9C8CB9]/40 bg-gradient-to-br from-[#9C8CB9]/15 via-white to-[#BA96C1]/15 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-[#4B3F6E] uppercase tracking-wider mb-3">
            <Sparkles className="h-4 w-4 text-[#6C5F8D]" />
            <span>Executive Assessment</span>
          </div>
          <p className="text-base sm:text-lg leading-relaxed text-[#2D2545] font-medium">
            {feedback?.overallSummary}
          </p>

          <div className="mt-6 pt-5 border-t border-[#E8E3EC] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
              <span className="text-[#6C5F8D] block text-[11px] font-semibold">Speech Duration</span>
              <span className="text-base font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                {formatTime(durationSec)}
              </span>
            </div>

            <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
              <span className="text-[#6C5F8D] block text-[11px] font-semibold">Words Delivered</span>
              <span className="text-base font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                {speechMetrics?.totalWords || 0}
              </span>
            </div>

            <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
              <span className="text-[#6C5F8D] block text-[11px] font-semibold">Clarity Index</span>
              <span className="text-base font-extrabold text-[#16A34A] font-mono mt-0.5 block">
                {speechMetrics?.clarityScore || 75}/100
              </span>
            </div>

            <div className="rounded-3xl bg-white p-4 border border-[#E8E3EC]">
              <span className="text-[#6C5F8D] block text-[11px] font-semibold">Camera Engagement</span>
              <span className="text-base font-extrabold text-[#6C5F8D] font-mono mt-0.5 block">
                {visualMetrics?.approximateGazePercentage || 80}%
              </span>
            </div>
          </div>
        </div>

        {/* Recorded Video Player */}
        {recording && (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 bg-[#FAF8FC] border-b border-[#E8E3EC]">
              <CardTitle className="text-sm flex items-center gap-2">
                <Video className="h-4 w-4 text-[#6C5F8D]" />
                <span>Recorded Session Playback</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Click any timestamp below to jump the video directly to that second
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 bg-black flex justify-center">
              <video
                ref={videoPlayerRef}
                controls
                playsInline
                crossOrigin="use-credentials"
                src={`${API_BASE_URL}/api/recordings/${recording._id}`}
                className="max-h-96 w-full object-contain"
              />
            </CardContent>
          </Card>
        )}

        {/* Strengths & Growth Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-[#DCFCE7] overflow-hidden">
            <CardHeader className="pb-3 bg-[#F0FDF4] border-b border-[#DCFCE7]">
              <div className="flex items-center gap-2 text-[#16A34A] font-bold text-sm">
                <CheckCircle2 className="h-4 w-4" />
                <span>Observed Strengths</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              {feedback?.communicationStrengths?.map((str, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-[#2D2545] leading-relaxed">
                  <div className="h-2 w-2 rounded-full bg-[#16A34A] mt-1.5 shrink-0" />
                  <span className="font-medium">{str}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-[#FEF3C7] overflow-hidden">
            <CardHeader className="pb-3 bg-[#FFFBEB] border-b border-[#FEF3C7]">
              <div className="flex items-center gap-2 text-[#D97706] font-bold text-sm">
                <AlertTriangle className="h-4 w-4" />
                <span>Targeted Growth Areas</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              {feedback?.improvementAreas?.map((imp, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-[#2D2545] leading-relaxed">
                  <div className="h-2 w-2 rounded-full bg-[#F59E0B] mt-1.5 shrink-0" />
                  <span className="font-medium">{imp}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Speech & Visual Detail Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Mic className="h-4 w-4 text-[#6C5F8D]" />
                <span>Speech Delivery & Pacing</span>
              </CardTitle>
              <CardDescription>Acoustic analysis from your recorded audio</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-[#6C5F8D] leading-relaxed font-medium">
                {feedback?.speechDeliveryFeedback}
              </p>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#F4F1F8]">
                <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC]">
                  <span className="text-[10px] text-[#6C5F8D] uppercase font-bold block">Pacing</span>
                  <span className="text-lg font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                    {wpm} WPM
                  </span>
                  <span className="text-[11px] font-semibold text-[#16A34A]">
                    {wpm >= 120 && wpm <= 155 ? "Optimal" : wpm < 120 ? "Deliberative" : "Rapid"}
                  </span>
                </div>

                <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC]">
                  <span className="text-[10px] text-[#6C5F8D] uppercase font-bold block">Filler Words</span>
                  <span className="text-lg font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                    {fillers}
                  </span>
                  <span className="text-[11px] font-semibold text-[#D97706]">
                    {fillers <= 3 ? "Controlled" : "Frequent"}
                  </span>
                </div>

                <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC]">
                  <span className="text-[10px] text-[#6C5F8D] uppercase font-bold block">Long Pauses</span>
                  <span className="text-lg font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                    {speechMetrics?.longPauses?.totalCount || 0}
                  </span>
                  <span className="text-[11px] font-semibold text-[#6C5F8D]">
                    {speechMetrics?.longPauses?.averagePauseSeconds || 0}s avg
                  </span>
                </div>
              </div>

              {speechMetrics?.fillerWords?.breakdown?.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs font-bold text-[#4B3F6E] block mb-2">
                    Detected Filler Frequencies:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {speechMetrics.fillerWords.breakdown.map((f, idx) => (
                      <span
                        key={idx}
                        className="px-3.5 py-1 rounded-full bg-[#FFFBEB] border border-[#FEF3C7] text-[#92400E] text-xs font-mono font-bold"
                      >
                        &ldquo;{f.word}&rdquo; × {f.count}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#6C5F8D]" />
                <span>Visual Communication Observations</span>
              </CardTitle>
              <CardDescription>Physical landmark telemetry from browser vision</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-[#6C5F8D] leading-relaxed font-medium">
                {feedback?.visualCommunicationObservations}
              </p>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#F4F1F8]">
                <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC]">
                  <span className="text-[10px] text-[#6C5F8D] uppercase font-bold block">Posture</span>
                  <span className="text-lg font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                    {visualMetrics?.postureStabilityScore || 75}%
                  </span>
                  <span className="text-[11px] font-semibold text-[#16A34A]">
                    {visualMetrics?.shoulderAlignment || "Balanced"}
                  </span>
                </div>

                <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC]">
                  <span className="text-[10px] text-[#6C5F8D] uppercase font-bold block">Gestures</span>
                  <span className="text-lg font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                    {visualMetrics?.handMovementFrequency || 0}/min
                  </span>
                  <span className="text-[11px] font-semibold text-[#6C5F8D]">
                    {visualMetrics?.gestureActivity || "Moderate"}
                  </span>
                </div>

                <div className="rounded-3xl bg-[#FAF8FC] p-4 border border-[#E8E3EC]">
                  <span className="text-[10px] text-[#6C5F8D] uppercase font-bold block">Camera Gaze</span>
                  <span className="text-lg font-extrabold text-[#4B3F6E] font-mono mt-0.5 block">
                    {visualMetrics?.approximateGazePercentage || 80}%
                  </span>
                  <span className="text-[11px] font-semibold text-[#6C5F8D]">Direct Alignment</span>
                </div>
              </div>

              <div className="rounded-3xl bg-[#9C8CB9]/15 p-3.5 border border-[#9C8CB9]/30 text-[11px] text-[#4B3F6E]">
                <strong>Note:</strong> Visual tracking measures physical alignment and movement cadence — never emotions or personality.
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Clickable Timestamp Notes */}
        {feedback?.timestampLinkedFeedback?.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#6C5F8D]" />
                <span>Timestamp-Linked Coaching Notes</span>
              </CardTitle>
              <CardDescription>
                Click any timestamp pill to jump your video to that exact moment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-[#F4F1F8]">
                {feedback.timestampLinkedFeedback.map((item, i) => {
                  const ts = item.timestamp || 0;
                  return (
                    <div key={i} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start gap-4">
                      <button
                        onClick={() => handleSeekVideo(ts)}
                        className="font-mono text-xs font-bold text-white bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] hover:brightness-110 px-4 py-1.5 rounded-full shrink-0 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                        title="Jump video to this moment"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{item.formattedTime || formatTime(ts)}</span>
                      </button>
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-[#4B3F6E]">{item.observation}</p>
                        <p className="text-[#6C5F8D] leading-relaxed">
                          <strong className="text-[#4B3F6E]">Suggestion:</strong> {item.suggestion}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Exercises & Next Goal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-base font-bold text-[#4B3F6E] flex items-center gap-2 px-1">
              <BookOpen className="h-4 w-4 text-[#6C5F8D]" />
              <span>Recommended Drills & Exercises</span>
            </h2>

            <div className="space-y-3">
              {feedback?.recommendedExercises?.map((ex, i) => (
                <Card key={i} className="p-5 hover:border-[#9C8CB9] transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="purple" className="text-[10px]">
                      {ex.targetedSkill || "Habit Building"}
                    </Badge>
                  </div>
                  <h4 className="text-sm font-bold text-[#4B3F6E]">{ex.title}</h4>
                  <p className="text-xs text-[#6C5F8D] mt-1 leading-relaxed">{ex.description}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#4B3F6E] px-1">
              Next Practice Objective
            </h2>

            <Card className="bg-gradient-to-br from-[#FAF8FC] to-white p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6C5F8D] block mb-2">
                  Target for Upcoming Session
                </span>
                <p className="text-xs text-[#4B3F6E] leading-relaxed italic font-medium">
                  &ldquo;
                  {feedback?.nextPracticeObjective ||
                    `Practice ${session?.scenario} again focusing on deliberate transitions.`}
                  &rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E8E3EC]">
                <Link href={`/scenarios?selected=${session?.scenario.toLowerCase().replace(/\s+/g, "-")}`}>
                  <Button size="sm" className="w-full gap-2">
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Run Drill Now</span>
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>

        {/* Full Transcript */}
        {transcript?.rawText && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold">Recorded Speech Transcript</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-3xl bg-[#FAF8FC] p-5 border border-[#E8E3EC] text-xs text-[#2D2545] font-mono leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                {transcript.rawText}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

export default function AnalysisReportPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC]">
          <p className="text-xs font-semibold text-[#6C5F8D]">Loading analysis report...</p>
        </div>
      }
    >
      <AnalysisReportContent params={params} />
    </Suspense>
  );
}
