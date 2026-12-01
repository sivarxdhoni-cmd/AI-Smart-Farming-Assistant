"use client";

import React, { useState } from "react";
import { BookOpen, Bug, ImagePlus, Info, Loader2, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import { askFarmingAssistant } from "@/services/farming";
import type { RagAskResponse } from "@/types/farming";

const CROPS = ["Rice", "Cotton", "Wheat", "Tomato", "Chilli", "Groundnut"];

export default function DiseaseManagementPage() {
  const { language } = useAuth();
  const t = TRANSLATIONS[language];

  const [crop, setCrop] = useState("Rice");
  const [question, setQuestion] = useState("");
  const [selectedImageName, setSelectedImageName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RagAskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) {
      setError("Please describe the disease or pest symptoms.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await askFarmingAssistant(
        `${crop} disease and pest management: ${question.trim()}`,
        language
      );
      setResult(response);
    } catch (err: unknown) {
      setError((err as Error)?.message || "Failed to retrieve guidance.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.diseaseManagement}>
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Bug className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14532D]">
                  {t.nav.diseaseManagement}
                </h2>
                <p className="text-sm text-gray-600">
                  Describe pest or disease symptoms to query verified agricultural
                  control practices.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Select Crop
                </label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                >
                  {CROPS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Describe Symptoms or Pest Question
                </label>
                <textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g., Yellowing leaves and dead heart symptoms in rice seedlings"
                  required
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                />
              </div>

              {/* Future Feature Notice for Image Upload */}
              <div className="rounded-xl border border-dashed border-yellow-300 bg-yellow-50/70 p-4">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-yellow-700" />
                  <div className="text-xs text-yellow-900">
                    <p className="font-semibold">
                      Optional Leaf Image Upload (Future Backend Feature)
                    </p>
                    <p className="mt-0.5">
                      Automated image-based disease classification is not yet
                      enabled in the backend. Your text description above is used
                      to retrieve verified RAG guidance.
                    </p>
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-yellow-400 bg-white px-3 py-1.5 font-medium text-yellow-900 hover:bg-yellow-50">
                      <ImagePlus className="h-3.5 w-3.5" />
                      {selectedImageName || "Preview Image Selection"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          setSelectedImageName(e.target.files?.[0]?.name || null)
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Get Verified Guidance
              </button>
            </form>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold text-[#14532D]">
                Disease &amp; Pest Guidance ({result.detected_language})
              </h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                {result.answer}
              </p>
              {result.sources?.length > 0 && (
                <div className="mt-4 border-t border-green-100 pt-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                    <BookOpen className="h-3.5 w-3.5" />
                    {t.actions.sources}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-gray-600">
                    {result.sources.map((s, i) => (
                      <li key={`${s.source}-${i}`}>
                        • {s.source}
                        {s.pages?.length ? ` (PDF pages: ${s.pages.join(", ")})` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
