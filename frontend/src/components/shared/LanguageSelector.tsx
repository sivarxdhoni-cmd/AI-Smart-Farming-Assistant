"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { LANGUAGE_OPTIONS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/types/auth";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useAuth();

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-3 py-1.5 shadow-sm">
      <Globe className="h-4 w-4 text-[#166534]" aria-hidden="true" />
      <label htmlFor="global-language-select" className="sr-only">
        Select Language
      </label>
      <select
        id="global-language-select"
        value={language}
        onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
        className={`bg-transparent text-sm font-medium text-[#166534] focus:outline-none ${
          compact ? "pr-1" : "pr-2"
        }`}
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
