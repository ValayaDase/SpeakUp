"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatTime } from "@/lib/utils";
import api from "@/lib/api";
import {
  User,
  Shield,
  Sliders,
  Trash2,
  Check,
  AlertTriangle,
  HardDrive,
  Save,
  Clock,
} from "lucide-react";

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

// User Profile, Preferences, Privacy & Recordings Settings Page
export default function SettingsPage() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState("profile");

  // Profile fields
  const [name, setName] = useState(user?.name || "");
  const [preferredLanguage, setPreferredLanguage] = useState(
    user?.preferredLanguage || "English"
  );
  const [communicationGoals, setCommunicationGoals] = useState(
    user?.communicationGoals || []
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Practice preferences
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(
    user?.practicePreferences?.dailyTargetMinutes || 15
  );
  const [targetDifficulty, setTargetDifficulty] = useState(
    user?.practicePreferences?.targetDifficulty || "Intermediate"
  );
  const [enableCameraByDefault, setEnableCameraByDefault] = useState(
    user?.practicePreferences?.enableCameraByDefault ?? true
  );

  // Privacy toggles
  const [storeRecordings, setStoreRecordings] = useState(
    user?.privacySettings?.storeRecordings ?? true
  );
  const [allowVisualAnalysis, setAllowVisualAnalysis] = useState(
    user?.privacySettings?.allowVisualAnalysis ?? true
  );
  const [allowAudioAnalysis, setAllowAudioAnalysis] = useState(
    user?.privacySettings?.allowAudioAnalysis ?? true
  );

  // Saved recordings list
  const [sessionsWithRecordings, setSessionsWithRecordings] = useState([]);
  const [loadingRecordings, setLoadingRecordings] = useState(false);

  // Account deletion modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Load recordings when user opens the Recordings Storage tab
  useEffect(() => {
    if (activeTab !== "recordings") return;

    async function fetchRecordings() {
      setLoadingRecordings(true);
      try {
        const res = await api.get("/api/sessions?limit=50");
        setSessionsWithRecordings(res.data?.data?.sessions || []);
      } catch (err) {
        console.warn("Could not load recordings list:", err);
      } finally {
        setLoadingRecordings(false);
      }
    }

    fetchRecordings();
  }, [activeTab]);

  function handleToggleGoal(goal) {
    setCommunicationGoals((prev) =>
      prev.includes(goal) ? prev.filter((item) => item !== goal) : [...prev, goal]
    );
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await api.put("/api/users/profile", {
        name,
        preferredLanguage,
        communicationGoals,
        practicePreferences: {
          dailyTargetMinutes,
          targetDifficulty,
          enableCameraByDefault,
        },
        privacySettings: {
          storeRecordings,
          allowVisualAnalysis,
          allowAudioAnalysis,
        },
      });

      await refreshUser();
      toastSuccess("Settings saved successfully.");
    } catch (err) {
      toastError(err.userMessage || "Failed to update settings.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleDeleteSessionRecording(sessionId) {
    if (!confirm("Are you sure you want to delete this recording and its analysis?")) return;
    try {
      await api.delete(`/api/sessions/${sessionId}`);
      toastSuccess("Recording and session removed.");
      setSessionsWithRecordings((prev) => prev.filter((s) => s._id !== sessionId));
    } catch (err) {
      toastError(err.userMessage || "Failed to remove recording.");
    }
  }

  async function handleConfirmDeleteAccount() {
    if (deleteConfirmationInput !== "DELETE") {
      toastError("Please type DELETE to confirm account removal.");
      return;
    }

    setIsDeletingAccount(true);
    try {
      await api.delete("/api/users/account");
      toastSuccess("Your account and all recorded data have been deleted.");
      await logout();
      router.push("/");
    } catch (err) {
      toastError(err.userMessage || "Failed to delete account.");
      setIsDeletingAccount(false);
    }
  }

  const tabs = [
    { key: "profile", label: "Profile & Goals", icon: User },
    { key: "preferences", label: "Practice Preferences", icon: Sliders },
    { key: "privacy", label: "Privacy & Controls", icon: Shield },
    { key: "recordings", label: "Recordings Storage", icon: HardDrive },
  ];

  return (
    <AppLayout>
      <div className="space-y-8 pb-16">
        {/* Curved Header */}
        <div className="p-7 rounded-[2.25rem] border border-[#E8E3EC] bg-white shadow-xs">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#4B3F6E]">
            Settings & Privacy
          </h1>
          <p className="text-xs sm:text-sm text-[#6C5F8D] mt-1">
            Manage your personal profile, practice preferences, and recording storage controls.
          </p>
        </div>

        {/* Curved Pill Tab Navigation */}
        <div className="flex flex-wrap gap-2 bg-[#F4F1F8] p-1.5 rounded-full w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-[#4B3F6E] shadow-xs"
                    : "text-[#6C5F8D] hover:text-[#4B3F6E]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PROFILE & GOALS */}
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile} className="space-y-6 max-w-3xl">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personal Information</CardTitle>
                <CardDescription>Update your display name and primary practice language</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] pl-1">
                      Email Address (Read-only)
                    </label>
                    <input
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="flex h-11 w-full rounded-2xl border border-[#DCD7D5] bg-[#FAF8FC] px-4 py-2 text-sm text-[#6C5F8D] cursor-not-allowed"
                    />
                  </div>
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
                        className={`p-2.5 rounded-full border text-xs font-bold transition-all text-center cursor-pointer ${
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
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Target Communication Goals</CardTitle>
                <CardDescription>
                  Used to tailor recommended practice scenarios on your dashboard
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {GOALS_LIST.map((goal) => {
                    const isSelected = communicationGoals.includes(goal);
                    return (
                      <button
                        type="button"
                        key={goal}
                        onClick={() => handleToggleGoal(goal)}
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
              </CardContent>
            </Card>

            <Button type="submit" isLoading={isSavingProfile} className="gap-2">
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </Button>
          </form>
        )}

        {/* TAB 2: PRACTICE PREFERENCES */}
        {activeTab === "preferences" && (
          <form onSubmit={handleSaveProfile} className="space-y-6 max-w-3xl">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Practice Studio Setup</CardTitle>
                <CardDescription>Configure your default session settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
                    Daily Practice Goal
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[10, 15, 20, 30].map((mins) => (
                      <button
                        type="button"
                        key={mins}
                        onClick={() => setDailyTargetMinutes(mins)}
                        className={`p-2.5 rounded-full border text-xs font-bold transition-all text-center cursor-pointer ${
                          dailyTargetMinutes === mins
                            ? "border-[#6C5F8D] bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-sm"
                            : "border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC]"
                        }`}
                      >
                        {mins} minutes
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6C5F8D] mb-2 pl-1">
                    Default Difficulty Target
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => setTargetDifficulty(lvl)}
                        className={`p-2.5 rounded-full border text-xs font-bold transition-all text-center cursor-pointer ${
                          targetDifficulty === lvl
                            ? "border-[#6C5F8D] bg-gradient-to-r from-[#6C5F8D] to-[#4B3F6E] text-white shadow-sm"
                            : "border-[#DCD7D5] bg-white text-[#4B3F6E] hover:bg-[#FAF8FC]"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F4F1F8]">
                  <div>
                    <h4 className="text-sm font-bold text-[#4B3F6E]">
                      Enable Camera by Default
                    </h4>
                    <p className="text-xs text-[#6C5F8D]">
                      Automatically request camera preview when opening the studio
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableCameraByDefault}
                    onChange={(e) => setEnableCameraByDefault(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#6C5F8D] cursor-pointer"
                  />
                </div>
              </CardContent>
            </Card>

            <Button type="submit" isLoading={isSavingProfile} className="gap-2">
              <Save className="h-4 w-4" />
              <span>Update Preferences</span>
            </Button>
          </form>
        )}

        {/* TAB 3: PRIVACY & CONTROLS */}
        {activeTab === "privacy" && (
          <form onSubmit={handleSaveProfile} className="space-y-6 max-w-3xl">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Privacy & Telemetry Controls</CardTitle>
                <CardDescription>
                  You own your voice and video recordings. Adjust your privacy controls below.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between pb-3.5 border-b border-[#F4F1F8]">
                  <div>
                    <h4 className="text-sm font-bold text-[#4B3F6E]">
                      Store Video Recordings on Disk
                    </h4>
                    <p className="text-xs text-[#6C5F8D] max-w-md">
                      Save your practice video privately so you can review playback later.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={storeRecordings}
                    onChange={(e) => setStoreRecordings(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#6C5F8D] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between pb-3.5 border-b border-[#F4F1F8]">
                  <div>
                    <h4 className="text-sm font-bold text-[#4B3F6E]">
                      In-Browser Visual Landmark Analysis
                    </h4>
                    <p className="text-xs text-[#6C5F8D] max-w-md">
                      Compute posture stability and camera alignment locally in your browser.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowVisualAnalysis}
                    onChange={(e) => setAllowVisualAnalysis(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#6C5F8D] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-[#4B3F6E]">
                      Web Audio Speech Metrics
                    </h4>
                    <p className="text-xs text-[#6C5F8D] max-w-md">
                      Measure speaking pace (WPM), audio volume variation, and filler words.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowAudioAnalysis}
                    onChange={(e) => setAllowAudioAnalysis(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#6C5F8D] cursor-pointer"
                  />
                </div>
              </CardContent>
            </Card>

            <Button type="submit" isLoading={isSavingProfile} className="gap-2">
              <Save className="h-4 w-4" />
              <span>Save Privacy Settings</span>
            </Button>

            {/* Account Deletion Box */}
            <Card className="border-[#FECACA] bg-[#FEF2F2]/40 mt-10">
              <CardHeader>
                <CardTitle className="text-base text-[#EF4444] flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Delete Account & Data</span>
                </CardTitle>
                <CardDescription className="text-xs text-[#991B1B]">
                  Permanently remove your profile, all video/audio files, and all analysis reports.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Permanently Purge My Account</span>
                </Button>
              </CardContent>
            </Card>
          </form>
        )}

        {/* TAB 4: RECORDINGS MANAGEMENT */}
        {activeTab === "recordings" && (
          <div className="space-y-4 max-w-4xl">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Saved Practice Recordings</CardTitle>
                <CardDescription>
                  Review or individually delete your stored recordings
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingRecordings ? (
                  <div className="py-12 text-center text-xs text-[#6C5F8D] flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 animate-spin text-[#6C5F8D]" />
                    <span>Loading recording inventory...</span>
                  </div>
                ) : sessionsWithRecordings.length === 0 ? (
                  <div className="py-12 text-center text-xs text-[#6C5F8D]">
                    No saved recordings found.
                  </div>
                ) : (
                  <div className="divide-y divide-[#F4F1F8]">
                    {sessionsWithRecordings.map((s) => (
                      <div
                        key={s._id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-[#4B3F6E]">{s.scenario}</h4>
                          <div className="flex items-center gap-3 text-[#6C5F8D] text-[11px]">
                            <span>{formatDate(s.createdAt)}</span>
                            <span>•</span>
                            <span>{formatTime(s.duration || s.targetDuration)}</span>
                            <span>•</span>
                            <span className="capitalize">
                              {s.mode?.replace("_", " ") || "Solo Practice"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link href={`/analysis/${s._id}`}>
                            <Button variant="outline" size="sm" className="text-xs">
                              View Analysis
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSessionRecording(s._id)}
                            className="text-[#EF4444] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Confirm Permanent Deletion"
          description="This action cannot be undone. All your session takes, transcripts, video files, and progress history will be deleted immediately."
          maxWidth="md"
        >
          <div className="space-y-4">
            <p className="text-xs text-[#6C5F8D]">
              Type <strong className="font-mono text-[#EF4444] font-bold">DELETE</strong> below to confirm:
            </p>

            <Input
              value={deleteConfirmationInput}
              onChange={(e) => setDeleteConfirmationInput(e.target.value)}
              placeholder="Type DELETE to confirm"
            />

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F4F1F8]">
              <Button variant="ghost" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                isLoading={isDeletingAccount}
                onClick={handleConfirmDeleteAccount}
                disabled={deleteConfirmationInput !== "DELETE"}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>Confirm Deletion</span>
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  );
}
