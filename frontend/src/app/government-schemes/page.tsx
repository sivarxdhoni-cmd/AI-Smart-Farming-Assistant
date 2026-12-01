"use client";

import React, { useState } from "react";
import { BookOpen, Landmark, Loader2, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import { askFarmingAssistant } from "@/services/farming";
import type { RagAskResponse } from "@/types/farming";

export default function GovernmentSchemesPage() {
  const { language } = useAuth();
  const t = TRANSLATIONS[language];

  const [queryText, setQueryText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RagAskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) return;

    setError(null);
    setLoading(true);
    try {
      const response = await askFarmingAssistant(
        `Government agricultural scheme query: ${queryText.trim()}`,
        language
      );
      setResult(response);
    } catch (err: unknown) {
      setError((err as Error)?.message || "Failed to query schemes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.governmentSchemes}>
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14532D]">
                  {t.nav.governmentSchemes}
                </h2>
                <p className="text-sm text-gray-600">
                  Query verified government agricultural scheme documents stored
                  in the RAG knowledge base.
                </p>
              </div>
            </div>

            <form onSubmit={handleSearch} className="mt-5 flex gap-3">
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Ask about a scheme (e.g., crop insurance, subsidy eligibility)"
                className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !queryText.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Search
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
                Scheme Information ({result.detected_language})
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
