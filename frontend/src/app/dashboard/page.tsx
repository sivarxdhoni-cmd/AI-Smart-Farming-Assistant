"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bug,
  CloudSun,
  History,
  IndianRupee,
  Landmark,
  MessageSquareText,
  Sparkles,
  Wheat,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import { listUserConversations } from "@/services/chatHistory";
import type { ConversationSummary } from "@/types/chat";

const QUICK_QUESTIONS = [
  "How can I improve rice crop growth?",
  "What are common pests in cotton?",
  "How should I manage soil nutrients?",
  "What is the correct irrigation guidance for my crop?",
];

export default function DashboardPage() {
  const { user, profile, language } = useAuth();
  const [recentChats, setRecentChats] = useState<ConversationSummary[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);

  const t = TRANSLATIONS[language];
  const displayName = profile?.fullName || user?.displayName || "Farmer";

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        const items = await listUserConversations(user.uid);
        if (active) setRecentChats(items.slice(0, 4));
      } catch (err) {
        console.error("Could not load recent conversations:", err);
      } finally {
        if (active) setLoadingChats(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const cards = [
    {
      title: t.nav.assistant,
      description: "Ask text or voice questions backed by verified RAG sources.",
      href: "/assistant",
      icon: MessageSquareText,
    },
    {
      title: t.nav.cropGuidance,
      description: "Cultivation, soil health, irrigation, and fertilizer guidance.",
      href: "/crop-guidance",
      icon: Wheat,
    },
    {
      title: t.nav.diseaseManagement,
      description: "Pest and crop disease management guidance from verified guides.",
      href: "/disease-management",
      icon: Bug,
    },
    {
      title: t.nav.weather,
      description: "Weather dashboard ready for live meteorological integration.",
      href: "/weather",
      icon: CloudSun,
    },
    {
      title: t.nav.mandiPrices,
      description: "Market price lookup structured for live agricultural feeds.",
      href: "/mandi-prices",
      icon: IndianRupee,
    },
    {
      title: t.nav.governmentSchemes,
      description: "Explore verified agricultural schemes and eligibility guidance.",
      href: "/government-schemes",
      icon: Landmark,
    },
  ];

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.dashboard}>
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Welcome Banner */}
          <section className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold text-[#14532D] sm:text-3xl">
                  {t.welcomeBack}, {displayName}!
                </h2>
                <p className="mt-1.5 text-sm text-gray-600 sm:text-base">
                  {t.dashboardSubtitle}
                </p>
              </div>
              <Link
                href="/assistant"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D]"
              >
                <MessageSquareText className="h-4 w-4" />
                {t.nav.assistant}
              </Link>
            </div>
          </section>

          {/* Feature Cards */}
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition hover:border-green-300 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 flex items-center justify-between text-base font-semibold text-[#14532D]">
                    {card.title}
                    <ArrowRight className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#166534]" />
                  </h3>
                  <p className="mt-2 text-sm text-gray-600">{card.description}</p>
                </Link>
              );
            })}
          </section>

          {/* Recent Conversations & Quick Suggestions */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-semibold text-[#14532D]">
                  <History className="h-4 w-4 text-[#166534]" />
                  {t.nav.chatHistory}
                </h3>
                <Link
                  href="/chat-history"
                  className="text-xs font-semibold text-[#166534] hover:underline"
                >
                  View all
                </Link>
              </div>

              {loadingChats ? (
                <p className="mt-4 text-sm text-gray-500">{t.actions.loading}</p>
              ) : recentChats.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-green-200 bg-[#F8FAF5] p-5 text-center">
                  <p className="text-sm text-gray-600">
                    No saved conversations yet. Start asking your farming
                    assistant!
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {recentChats.map((chat) => (
                    <li key={chat.conversationId}>
                      <Link
                        href={`/assistant?conversationId=${chat.conversationId}`}
                        className="block rounded-xl border border-green-100 bg-[#F8FAF5] px-4 py-3 transition hover:border-green-300 hover:bg-white"
                      >
                        <p className="truncate text-sm font-medium text-[#14532D]">
                          {chat.title}
                        </p>
                        {chat.lastMessage && (
                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {chat.lastMessage}
                          </p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-semibold text-[#14532D]">
                <Sparkles className="h-4 w-4 text-[#22C55E]" />
                Quick Question Suggestions
              </h3>
              <div className="mt-4 space-y-2.5">
                {QUICK_QUESTIONS.map((q) => (
                  <Link
                    key={q}
                    href={`/assistant?q=${encodeURIComponent(q)}`}
                    className="flex items-center justify-between rounded-xl border border-green-100 bg-[#F8FAF5] px-4 py-3 text-sm text-gray-700 transition hover:border-green-300 hover:bg-white hover:text-[#166534]"
                  >
                    <span>{q}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#166534]" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
