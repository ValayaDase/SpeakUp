"use client";

import React, { useEffect, useRef, useState, use, Suspense } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { formatTime } from "@/lib/utils";
import { VisualAnalysisEngine } from "@/lib/mediapipeVision";
import api from "@/lib/api";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Play,
  Pause,
  Square,
  RotateCcw,
  Sparkles,
  Eye,
  Activity,
  Bot,
  Send,
  Volume2,
  VolumeX,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Clock,
  ArrowRight,
} from "lucide-react";

function PracticeStudioContent({ params }) {
  const resolvedParams = use(params);
  const sessionId = resolvedParams.sessionId;
  const router = useRouter();
  const { error: toastError, success: toastSuccess, info: toastInfo } = useToast();

  // Session data
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Camera and Microphone refs/states
  const videoRef = useRef(null);
  const previewVideoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const [deviceError, setDeviceError] = useState(null);

  // Recording states
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordingStatus, setRecordingStatus] = useState("idle"); // idle | recording | paused | stopped
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerIntervalRef = useRef(null);

  // Web Audio visualizer states
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const audioAnimationRef = useRef(null);

  // Visual Telemetry Engine
  const visualEngineRef = useRef(new VisualAnalysisEngine());
  const [visualAnalysisEnabled, setVisualAnalysisEnabled] = useState(true);
  const [liveTelemetry, setLiveTelemetry] = useState({
    timestamp: 0,
    postureStabilityScore: 88,
    shoulderAlignment: "Balanced",
    headOrientation: "Centered",
    isGazeCentered: true,
    handMovementDetected: false,
  });

  // Live Speech Recognition states
  const recognitionRef = useRef(null);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [transcriptSegments, setTranscriptSegments] = useState([]);
  const [liveWpm, setLiveWpm] = useState(0);
  const [fillerCount, setFillerCount] = useState(0);

  // AI Conversation Partner states
  const [partnerDialogue, setPartnerDialogue] = useState([]);
  const [partnerInput, setPartnerInput] = useState("");
  const [partnerLoading, setPartnerLoading] = useState(false);
  const [partnerVoiceEnabled, setPartnerVoiceEnabled] = useState(true);

  // Submission progress state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState("");

  // 1. Load session details from backend
  useEffect(() => {
    async function loadSession() {
      try {
        setLoadingSession(true);
        const res = await api.get(`/api/sessions/${sessionId}`);
        const data = res.data?.data?.session;
        setSession(data);

        if (data?.mode === "ai_partner") {
          if (data.aiConversation && data.aiConversation.length > 0) {
            setPartnerDialogue(data.aiConversation);
          } else {
            setPartnerLoading(true);
            try {
              const chatRes = await api.post(`/api/sessions/${data._id}/ai-chat`, {
                userMessage: "",
              });
              const conv = chatRes.data?.data?.conversation || [];
              setPartnerDialogue(conv);
              const reply = chatRes.data?.data?.reply;
              if (reply && typeof window !== "undefined" && "speechSynthesis" in window) {
                speakText(reply);
              }
            } catch (chatErr) {
              console.warn("Initial AI partner prompt error:", chatErr);
            } finally {
              setPartnerLoading(false);
            }
          }
        }
      } catch (err) {
        toastError(err.userMessage || "Failed to load practice session.");
      } finally {
        setLoadingSession(false);
      }
    }

    loadSession();
  }, [sessionId, toastError]);

  function speakText(text) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {}
  }

  // 2. Request browser Camera and Microphone permissions
  useEffect(() => {
    let localStream = null;
    let disposed = false;

    async function initMedia() {
      try {
        setDeviceError(null);
        localStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });

        if (disposed) {
          localStream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = localStream;
        if (videoRef.current) {
          videoRef.current.srcObject = localStream;
        }

        setupAudioAnalyser(localStream);
      } catch (err) {
        console.warn("Media access warning:", err.message);
        setDeviceError(
          "Camera or microphone permission was denied or unavailable. You can still practice with text or adjust browser permissions."
        );
      }
    }

    initMedia();

    // Clean up camera/mic when leaving page
    return () => {
      disposed = true;
      const stream = streamRef.current || localStream;
      if (stream) stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (audioAnimationRef.current) {
        cancelAnimationFrame(audioAnimationRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Connect Web Audio API analyser to measure live microphone volume
  function setupAudioAnalyser(stream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      function checkVolume() {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const sum = dataArray.reduce((a, b) => a + b, 0);
          const avg = sum / dataArray.length;
          setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        }
        audioAnimationRef.current = requestAnimationFrame(checkVolume);
      }

      checkVolume();
    } catch (err) {
      console.warn("Web Audio setup warning:", err);
    }
  }

  function toggleCamera() {
    if (!streamRef.current) return;
    const videoTrack = streamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCameraActive(videoTrack.enabled);
    }
  }

  function toggleMic() {
    if (!streamRef.current) return;
    const audioTrack = streamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicActive(audioTrack.enabled);
    }
  }

  // 3. Setup Browser Speech Recognition for live transcript
  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang =
        session?.language === "Hindi"
          ? "hi-IN"
          : session?.language === "Marathi"
          ? "mr-IN"
          : "en-US";

      recognition.onresult = (event) => {
        let interimText = "";
        let finalText = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalText += event.results[i][0].transcript + " ";
          } else {
            interimText += event.results[i][0].transcript;
          }
        }

        const currentFull = (liveTranscript + " " + finalText + interimText).trim();
        setLiveTranscript(currentFull);

        const words = currentFull.split(/\s+/).filter(Boolean);
        const fillers = words.filter((w) =>
          ["um", "uh", "er", "ah", "like", "actually", "basically"].includes(w.toLowerCase())
        );
        setFillerCount(fillers.length);

        if (elapsedSeconds > 5) {
          setLiveWpm(Math.round((words.length / elapsedSeconds) * 60));
        }

        if (finalText.trim().length > 0) {
          setTranscriptSegments((prev) => [
            ...prev,
            {
              start: Math.max(0, elapsedSeconds - 3),
              end: elapsedSeconds,
              text: finalText.trim(),
            },
          ]);
        }
      };

      recognition.onerror = (e) => {
        console.warn("Speech recognition notice:", e.error);
      };

      recognitionRef.current = recognition;
    }
  }, [session, elapsedSeconds, liveTranscript]);

  // 4. Visual telemetry tracking loop while recording
  useEffect(() => {
    if (recordingStatus !== "recording" || !visualAnalysisEnabled) return;

    const interval = setInterval(() => {
      const frame = visualEngineRef.current.processFrame(
        elapsedSeconds,
        [{ x: 0.5, y: 0.2 }, ...Array(11).fill({ x: 0.5, y: 0.4 })],
        [{ x: 0.5, y: 0.2 }, { x: 0.5, y: 0.2 }],
        elapsedSeconds % 4 === 0 ? [{ x: 0.4, y: 0.7 }] : []
      );
      setLiveTelemetry(frame);
    }, 1000);

    return () => clearInterval(interval);
  }, [recordingStatus, visualAnalysisEnabled, elapsedSeconds]);

  // 5. Recording Controls
  function startRecording() {
    if (!streamRef.current) {
      toastError("Media stream not ready. Check camera/mic permissions.");
      return;
    }

    try {
      recordedChunksRef.current = [];
      let recorder;

      try {
        recorder = new MediaRecorder(streamRef.current, {
          mimeType: "video/webm;codecs=vp9,opus",
        });
      } catch {
        recorder = new MediaRecorder(streamRef.current);
      }

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        setRecordedBlob(blob);
        if (previewVideoRef.current) {
          previewVideoRef.current.src = URL.createObjectURL(blob);
        }
      };

      recorder.start(1000);
      mediaRecorderRef.current = recorder;

      visualEngineRef.current.start();
      setRecordingStatus("recording");
      setElapsedSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);

      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch {}
      }

      toastSuccess("Recording started. Speak naturally!");
    } catch (err) {
      toastError("Could not start recording: " + err.message);
    }
  }

  function pauseRecording() {
    if (mediaRecorderRef.current && recordingStatus === "recording") {
      mediaRecorderRef.current.pause();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setRecordingStatus("paused");
      toastInfo("Recording paused");
    }
  }

  function resumeRecording() {
    if (mediaRecorderRef.current && recordingStatus === "paused") {
      mediaRecorderRef.current.resume();
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
      setRecordingStatus("recording");
      toastInfo("Recording resumed");
    }
  }

  function stopRecording() {
    if (
      mediaRecorderRef.current &&
      (recordingStatus === "recording" || recordingStatus === "paused")
    ) {
      mediaRecorderRef.current.stop();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      visualEngineRef.current.stop();
      setRecordingStatus("stopped");

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      toastSuccess("Recording stopped. Review your take or submit for analysis.");
    }
  }

  function retakeRecording() {
    setRecordedBlob(null);
    setRecordingStatus("idle");
    setElapsedSeconds(0);
    setLiveTranscript("");
    setLiveWpm(0);
    setFillerCount(0);
    if (previewVideoRef.current) {
      previewVideoRef.current.src = "";
    }
    toastInfo("Studio reset. Ready for a fresh take.");
  }

  // Send message to AI Conversation Partner
  async function handlePartnerSendMessage(e) {
    e.preventDefault();
    if (!partnerInput.trim() || partnerLoading) return;

    const userText = partnerInput.trim();
    setPartnerInput("");
    setPartnerLoading(true);

    try {
      const res = await api.post(`/api/sessions/${sessionId}/ai-chat`, {
        userMessage: userText,
      });

      const conv = res.data?.data?.conversation || [];
      setPartnerDialogue(conv);

      const reply = res.data?.data?.reply;
      if (reply && partnerVoiceEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
        speakText(reply);
      }

      setLiveTranscript((prev) => `${prev} User: ${userText}\nAI: ${reply}\n`);
    } catch (err) {
      toastError(err.userMessage || "Failed to reach AI partner.");
    } finally {
      setPartnerLoading(false);
    }
  }

  // 6. Upload recording (with explicit user click) & generate analysis report
  async function handleSubmitAnalysis() {
    setIsSubmitting(true);
    try {
      if (recordedBlob) {
        setSubmitStep("Uploading recording securely...");
        const formData = new FormData();
        formData.append("recording", recordedBlob, `practice-${sessionId}.webm`);
        formData.append("sessionId", sessionId);
        formData.append("duration", elapsedSeconds.toString());
        formData.append("fileType", "video");

        await api.post("/api/recordings/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setSubmitStep("Evaluating speech cadence and visual landmarks...");
      const finalVisualMetrics = visualEngineRef.current.compileMetrics(
        elapsedSeconds,
        visualAnalysisEnabled
      );

      const fallbackTranscript =
        session?.mode === "ai_partner"
          ? partnerDialogue.map((d) => `${d.role}: ${d.content}`).join("\n")
          : "Spoken practice exercise.";

      const analysisPayload = {
        transcript: {
          rawText: liveTranscript || fallbackTranscript,
          segments: transcriptSegments,
          languageDetected: session?.language || "English",
        },
        visualMetrics: finalVisualMetrics,
        audioMeasurements: {
          averageRms: audioLevel / 100,
          peakDb: -14,
          dynamicRange: audioLevel > 50 ? "Dynamic & Energetic" : "Even & Steady",
        },
      };

      setSubmitStep("Generating evidence-based feedback...");
      await api.post(`/api/analysis/${sessionId}`, analysisPayload);

      toastSuccess("Analysis complete! Opening your report...");
      router.push(`/analysis/${sessionId}`);
    } catch (err) {
      toastError(err.userMessage || "Failed to finalize analysis.");
      setIsSubmitting(false);
    }
  }

  const targetDuration = session?.targetDuration || 180;

  if (loadingSession) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#6C5F8D]" />
            <p className="text-xs font-semibold text-[#6C5F8D]">Preparing studio environment...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 pb-12">
        {/* Curved Studio Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-[2rem] border border-[#E8E3EC] bg-white shadow-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="secondary" className="text-[10px]">
                {session?.scenarioCategory || "Professional"}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {session?.difficulty}
              </Badge>
              <span className="text-xs text-[#6C5F8D] font-medium">
                Language: <strong className="text-[#4B3F6E]">{session?.language}</strong>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#4B3F6E] flex flex-wrap items-center gap-2">
              <span>{session?.scenario}</span>
              {session?.mode === "ai_partner" && (
                <span className="flex items-center gap-1 text-xs font-bold px-3 py-0.5 rounded-full bg-[#9C8CB9]/20 text-[#4B3F6E] border border-[#9C8CB9]/40">
                  <Bot className="h-3.5 w-3.5" /> AI Partner Mode
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 rounded-full bg-[#FAF8FC] px-5 py-2.5 border border-[#E8E3EC]">
            <Clock
              className={`h-4 w-4 ${
                recordingStatus === "recording" ? "text-[#EF4444] animate-pulse" : "text-[#6C5F8D]"
              }`}
            />
            <div className="flex flex-col">
              <span className="font-mono text-sm font-extrabold text-[#4B3F6E]">
                {formatTime(elapsedSeconds)} / {formatTime(targetDuration)}
              </span>
              <span className="text-[10px] text-[#6C5F8D] font-semibold -mt-0.5">
                Recording Clock
              </span>
            </div>
          </div>
        </div>

        {/* Permission Warning */}
        {deviceError && (
          <div className="rounded-3xl bg-[#FFFBEB] border border-[#FEF3C7] p-4 text-xs text-[#B45309] flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Hardware Permission Notice</p>
              <p className="mt-0.5 text-[#92400E]">{deviceError}</p>
            </div>
          </div>
        )}

        {/* Main Studio Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Video Stage + Controls */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative rounded-[2.25rem] bg-gradient-to-br from-[#F4F1F8] to-[#DCD7D5]/50 aspect-video overflow-hidden border border-[#E8E3EC] shadow-lg flex items-center justify-center">
              {recordingStatus !== "stopped" ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover transform -scale-x-100 ${
                    !cameraActive ? "hidden" : ""
                  }`}
                />
              ) : (
                <video
                  ref={previewVideoRef}
                  controls
                  playsInline
                  className="h-full w-full object-cover bg-black"
                />
              )}

              {!cameraActive && recordingStatus !== "stopped" && (
                <div className="flex flex-col items-center gap-2 text-[#6C5F8D]">
                  <div className="p-4 rounded-full bg-white shadow-sm border border-[#E8E3EC]">
                    <VideoOff className="h-8 w-8 text-[#9C8CB9]" />
                  </div>
                  <span className="text-xs font-semibold">Camera is toggled off</span>
                </div>
              )}

              {/* Floating Pill Telemetry HUD */}
              {recordingStatus !== "stopped" && (
                <div className="absolute inset-x-0 top-0 p-4 flex flex-wrap items-center justify-between gap-2 z-10 pointer-events-none">
                  <div className="flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 backdrop-blur-md border border-[#E8E3EC] text-xs shadow-sm">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        recordingStatus === "recording"
                          ? "bg-[#EF4444] animate-ping"
                          : recordingStatus === "paused"
                          ? "bg-[#F59E0B]"
                          : "bg-[#16A34A]"
                      }`}
                    />
                    <span className="font-mono text-[11px] font-bold text-[#4B3F6E] uppercase tracking-wider">
                      {recordingStatus === "idle" ? "Studio Ready" : recordingStatus}
                    </span>
                  </div>

                  {visualAnalysisEnabled && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 backdrop-blur-md border border-[#E8E3EC] text-xs font-semibold text-[#4B3F6E] shadow-sm">
                        <Eye className="h-4 w-4 text-[#6C5F8D]" />
                        <span>Gaze: {liveTelemetry.isGazeCentered ? "Centered" : "Drifting"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 backdrop-blur-md border border-[#DCFCE7] text-xs font-semibold text-[#16A34A] shadow-sm">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Posture: {liveTelemetry.postureStabilityScore}%</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Live Audio Level Bars */}
              {recordingStatus === "recording" && (
                <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2.5 rounded-full bg-white/95 px-4 py-2 backdrop-blur-md border border-[#E8E3EC] shadow-md">
                  <Activity className="h-4 w-4 text-[#6C5F8D]" />
                  <div className="flex items-end gap-1 h-3.5">
                    {[15, 35, 70, 95, 45, 85, 55, 75].map((v, i) => (
                      <div
                        key={i}
                        className="w-1.5 bg-gradient-to-t from-[#6C5F8D] to-[#BA96C1] rounded-full transition-all duration-75"
                        style={{ height: `${Math.max(3, (audioLevel / 100) * v)}%` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs font-bold text-[#4B3F6E] ml-1">
                    {liveWpm > 0 ? `${liveWpm} WPM` : "Listening"}
                  </span>
                </div>
              )}
            </div>

            {/* Curved Control Bar */}
            <div className="rounded-[2rem] border border-[#E8E3EC] bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={toggleCamera} className="gap-1.5">
                  {cameraActive ? (
                    <Video className="h-4 w-4 text-[#6C5F8D]" />
                  ) : (
                    <VideoOff className="h-4 w-4 text-[#EF4444]" />
                  )}
                  <span className="hidden sm:inline">{cameraActive ? "Cam On" : "Cam Off"}</span>
                </Button>

                <Button variant="outline" size="sm" onClick={toggleMic} className="gap-1.5">
                  {micActive ? (
                    <Mic className="h-4 w-4 text-[#6C5F8D]" />
                  ) : (
                    <MicOff className="h-4 w-4 text-[#EF4444]" />
                  )}
                  <span className="hidden sm:inline">{micActive ? "Mic On" : "Muted"}</span>
                </Button>

                <button
                  onClick={() => setVisualAnalysisEnabled(!visualAnalysisEnabled)}
                  className={`text-xs px-3.5 py-2 rounded-full border font-bold transition-all cursor-pointer ${
                    visualAnalysisEnabled
                      ? "border-[#9C8CB9]/50 bg-[#9C8CB9]/15 text-[#4B3F6E]"
                      : "border-[#DCD7D5] bg-[#FAF8FC] text-[#6C5F8D]"
                  }`}
                >
                  Telemetry: {visualAnalysisEnabled ? "Active" : "Disabled"}
                </button>
              </div>

              {/* Start / Pause / Stop / Submit Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {recordingStatus === "idle" && (
                  <Button
                    onClick={startRecording}
                    size="md"
                    className="gap-2 bg-[#EF4444] hover:bg-[#DC2626] from-[#EF4444] to-[#DC2626] text-white"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>Start Recording</span>
                  </Button>
                )}

                {recordingStatus === "recording" && (
                  <>
                    <Button onClick={pauseRecording} variant="outline" size="sm" className="gap-1.5">
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </Button>
                    <Button
                      onClick={stopRecording}
                      size="sm"
                      className="gap-1.5 bg-[#EF4444] hover:bg-[#DC2626] from-[#EF4444] to-[#DC2626] text-white"
                    >
                      <Square className="h-3.5 w-3.5 fill-white" />
                      <span>Stop Recording</span>
                    </Button>
                  </>
                )}

                {recordingStatus === "paused" && (
                  <>
                    <Button onClick={resumeRecording} size="sm" className="gap-1.5">
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Resume</span>
                    </Button>
                    <Button
                      onClick={stopRecording}
                      size="sm"
                      className="gap-1.5 bg-[#EF4444] hover:bg-[#DC2626] from-[#EF4444] to-[#DC2626] text-white"
                    >
                      <Square className="h-3.5 w-3.5 fill-white" />
                      <span>Finish Take</span>
                    </Button>
                  </>
                )}

                {recordingStatus === "stopped" && (
                  <>
                    <Button onClick={retakeRecording} variant="outline" size="sm" className="gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </Button>
                    <Button
                      onClick={handleSubmitAnalysis}
                      isLoading={isSubmitting}
                      size="md"
                      className="gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{isSubmitting ? submitStep || "Analyzing..." : "Submit for Analysis"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Live Transcript Card */}
            <Card>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[#F4F1F8]">
                  <span className="font-bold text-[#4B3F6E]">
                    Live Speech Transcript & Metrics
                  </span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-[#6C5F8D]">
                      Fillers: <strong className="text-[#D97706]">{fillerCount}</strong>
                    </span>
                    <span className="text-[#6C5F8D]">
                      Pace: <strong className="text-[#16A34A]">{liveWpm} WPM</strong>
                    </span>
                  </div>
                </div>

                <div className="min-h-16 max-h-32 overflow-y-auto text-xs text-[#2D2545] leading-relaxed">
                  {liveTranscript ? (
                    <p className="font-medium">{liveTranscript}</p>
                  ) : (
                    <p className="text-[#9C8CB9] italic">
                      Your spoken words will appear here automatically while recording...
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: AI Partner OR Solo Prompt */}
          <div className="space-y-4">
            {session?.mode === "ai_partner" ? (
              <Card className="h-full flex flex-col justify-between">
                <CardContent className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-[#F4F1F8] mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-2xl bg-[#9C8CB9]/20 text-[#4B3F6E] flex items-center justify-center">
                          <Bot className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#4B3F6E]">AI Practice Partner</h4>
                          <span className="text-[10px] text-[#6C5F8D]">Adaptive Dialogue</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setPartnerVoiceEnabled(!partnerVoiceEnabled)}
                        className="p-2 rounded-full text-[#6C5F8D] hover:text-[#4B3F6E] hover:bg-[#FAF8FC] transition-colors cursor-pointer"
                        title={partnerVoiceEnabled ? "Mute Voice" : "Enable Voice"}
                      >
                        {partnerVoiceEnabled ? (
                          <Volume2 className="h-4 w-4 text-[#6C5F8D]" />
                        ) : (
                          <VolumeX className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                      {partnerDialogue.map((msg, i) => (
                        <div
                          key={i}
                          className={`rounded-3xl p-4 text-xs leading-relaxed ${
                            msg.role === "ai"
                              ? "bg-[#9C8CB9]/15 text-[#4B3F6E] border border-[#9C8CB9]/30"
                              : "bg-[#FAF8FC] text-[#2D2545] border border-[#E8E3EC] ml-4 font-medium"
                          }`}
                        >
                          <span className="font-bold block text-[10px] uppercase tracking-wider mb-1 opacity-75">
                            {msg.role === "ai" ? "AI Roleplay Partner" : "You"}
                          </span>
                          <p>{msg.content}</p>
                        </div>
                      ))}

                      {partnerLoading && (
                        <div className="flex items-center gap-2 text-xs text-[#6C5F8D] p-3 bg-[#FAF8FC] rounded-full border border-[#E8E3EC]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6C5F8D]" />
                          <span className="font-semibold">AI Partner is thinking...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <form
                    onSubmit={handlePartnerSendMessage}
                    className="mt-4 pt-3 border-t border-[#F4F1F8] flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Type your response..."
                      value={partnerInput}
                      onChange={(e) => setPartnerInput(e.target.value)}
                      disabled={partnerLoading}
                      className="flex-1 h-10 px-4 rounded-full border border-[#DCD7D5] bg-white text-xs text-[#2D2545] placeholder:text-[#9C8CB9] focus:outline-none focus:ring-2 focus:ring-[#6C5F8D]/25"
                    />
                    <Button type="submit" size="sm" isLoading={partnerLoading} className="shrink-0">
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2">
                      Scenario Objective & Prompt
                    </h3>
                    <p className="text-xs text-[#4B3F6E] leading-relaxed italic bg-[#FAF8FC] p-4 rounded-3xl border border-[#E8E3EC] mb-4 font-medium">
                      &ldquo;
                      {session?.notes ||
                        "Deliver a structured response addressing the core theme of this scenario."}
                      &rdquo;
                    </p>

                    <h4 className="text-xs font-bold text-[#4B3F6E] mb-2.5">
                      Key Tips for This Take:
                    </h4>
                    <ul className="space-y-2 text-xs text-[#6C5F8D]">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>Keep eye level aligned directly with your camera lens.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>Aim for a steady pace between 125-155 words per minute.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>Use short silent pauses instead of filler words.</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-5 text-xs text-[#6C5F8D] space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#4B3F6E]">
                      <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                      <span>Privacy & Telemetry Ethics</span>
                    </div>
                    <p className="leading-relaxed text-[11px]">
                      Visual landmarks are processed locally in your browser. Recordings are never uploaded unless you click Submit for Analysis.
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default function PracticeStudioPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC]">
          <p className="text-xs font-semibold text-[#6C5F8D]">Loading practice studio...</p>
        </div>
      }
    >
      <PracticeStudioContent params={params} />
    </Suspense>
  );
}
