"use client";

import React, { useState } from "react";
import { BookOpen, Loader2, Send, Wheat } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import { askFarmingAssistant } from "@/services/farming";
import type { RagAskResponse } from "@/types/farming";

const CROPS = ["Rice", "Wheat", "Cotton", "Maize", "Sugarcane", "Groundnut"];
const TOPICS = [
  "Crop Cultivation",
  "Soil Health",
  "Irrigation Guidance",
  "Fertilizer Guidance",
];

export default function CropGuidancePage() {
  const { language } = useAuth();
  const t = TRANSLATIONS[language];

  const [crop, setCrop] = useState("Rice");
  const [topic, setTopic] = useState("Crop Cultivation");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RagAskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = question.trim()
      ? `${crop} (${topic}): ${question.trim()}`
      : `Provide ${topic.toLowerCase()} for ${crop}.`;

    setError(null);
    setLoading(true);
    try {
      const response = await askFarmingAssistant(prompt, language);
      setResult(response);
    } catch (err: unknown) {
      setError((err as Error)?.message || "Failed to fetch crop guidance.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.cropGuidance}>
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Wheat className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14532D]">
                  {t.nav.cropGuidance}
                </h2>
                <p className="text-sm text-gray-600">
                  Grounded cultivation, soil, irrigation, and fertilizer guidance
                  from the RAG knowledge base.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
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
                    Guidance Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                  >
                    {TOPICS.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Specific Question (optional)
                </label>
                <textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g., What is the recommended irrigation schedule during tillering?"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                />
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
                RAG Guidance Response ({result.detected_language})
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
