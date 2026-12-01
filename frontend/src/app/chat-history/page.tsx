"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { History, Loader2, MessageSquareText, Search, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import {
  deleteUserConversation,
  listUserConversations,
} from "@/services/chatHistory";
import type { ConversationSummary } from "@/types/chat";

export default function ChatHistoryPage() {
  const { user, language } = useAuth();
  const t = TRANSLATIONS[language];

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConversations = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listUserConversations(user.uid);
      setConversations(items);
    } catch (err) {
      console.error("Error loading conversations:", err);
      setError("Could not load your chat history from Firestore.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleDelete = async (conversationId: string) => {
    if (!user) return;
    if (!window.confirm("Delete this conversation permanently?")) return;

    try {
      await deleteUserConversation(user.uid, conversationId);
      setConversations((prev) =>
        prev.filter((c) => c.conversationId !== conversationId)
      );
    } catch (err) {
      console.error("Failed to delete conversation:", err);
      setError("Failed to delete conversation.");
    }
  };

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.chatHistory}>
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <History className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14532D]">
                  {t.nav.chatHistory}
                </h2>
                <p className="text-sm text-gray-600">
                  Your private conversations stored securely in Firestore.
                </p>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search titles..."
                className="w-full rounded-xl border border-gray-300 py-2 pl-9 pr-4 text-sm focus:border-[#166534] focus:outline-none sm:w-64"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center gap-2 rounded-2xl border border-green-100 bg-white p-6 text-sm text-gray-600">
              <Loader2 className="h-4 w-4 animate-spin text-[#166534]" />
              {t.actions.loading}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-green-200 bg-white p-10 text-center">
              <p className="text-sm text-gray-600">
                No conversations found. Start a new chat in the AI Farming
                Assistant.
              </p>
              <Link
                href="/assistant"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                <MessageSquareText className="h-4 w-4" />
                Open Assistant
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((conv) => (
                <div
                  key={conv.conversationId}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-green-100 bg-white p-5 shadow-sm"
                >
                  <Link
                    href={`/assistant?conversationId=${conv.conversationId}`}
                    className="min-w-0 flex-1"
                  >
                    <h3 className="truncate text-base font-semibold text-[#14532D] hover:underline">
                      {conv.title}
                    </h3>
                    {conv.lastMessage && (
                      <p className="mt-1 truncate text-sm text-gray-600">
                        {conv.lastMessage}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-gray-400">
                      Updated: {new Date(conv.updatedAt).toLocaleString()}
                    </p>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(conv.conversationId)}
                    className="rounded-xl border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
