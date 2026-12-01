"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Loader2,
  Mic,
  Plus,
  Send,
  Square,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import {
  createConversation,
  getConversationMessages,
  listUserConversations,
  saveMessageToConversation,
} from "@/services/chatHistory";
import { askFarmingAssistant } from "@/services/farming";
import { fetchProtectedAudioBlobUrl, sendVoiceQuery } from "@/services/voice";
import type { ChatMessage, ConversationSummary } from "@/types/chat";

const SUGGESTED_QUESTIONS = [
  "How can I improve rice crop growth?",
  "What are common pests in cotton?",
  "How should I manage soil nutrients?",
  "What is the correct irrigation guidance for my crop?",
];

function AssistantContent() {
  const { user, language } = useAuth();
  const searchParams = useSearchParams();
  const t = TRANSLATIONS[language];

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Voice recording & playback state
  const [recording, setRecording] = useState(false);
  const [voiceProcessing, setVoiceProcessing] = useState(false);
  const [audioPlayUrl, setAudioPlayUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadSidebarHistory = useCallback(async () => {
    if (!user) return;
    try {
      const items = await listUserConversations(user.uid);
      setConversations(items);
    } catch (err) {
      console.error("Failed to load conversation sidebar:", err);
    }
  }, [user]);

  useEffect(() => {
    loadSidebarHistory();
  }, [loadSidebarHistory]);

  useEffect(() => {
    const convId = searchParams.get("conversationId");
    const prefillQ = searchParams.get("q");
    if (prefillQ) {
      setInput(prefillQ);
    }
    if (convId && user) {
      setActiveConversationId(convId);
      getConversationMessages(user.uid, convId)
        .then(setMessages)
        .catch((err) => {
          console.error("Failed to load messages:", err);
          setError("Could not load selected conversation.");
        });
    }
  }, [searchParams, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, voiceProcessing]);

  const persistExchange = async (
    userMsg: ChatMessage,
    assistantMsg: ChatMessage
  ) => {
    if (!user) return;
    let convId = activeConversationId;
    if (!convId) {
      convId = await createConversation(user.uid, userMsg.content);
      setActiveConversationId(convId);
    }
    await saveMessageToConversation(user.uid, convId, userMsg);
    await saveMessageToConversation(user.uid, convId, assistantMsg);
    await loadSidebarHistory();
  };

  const handleSendText = async (questionText?: string) => {
    const text = (questionText ?? input).trim();
    if (!text || sending || voiceProcessing) return;

    setError(null);
    if (!questionText) setInput("");

    const userMsg: ChatMessage = {
      messageId: `msg_${Date.now()}_u`,
      role: "user",
      content: text,
      language,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await askFarmingAssistant(text, language);
      const assistantMsg: ChatMessage = {
        messageId: `msg_${Date.now()}_a`,
        role: "assistant",
        content: res.answer,
        language: res.detected_language || language,
        timestamp: new Date().toISOString(),
        sources: res.sources || [],
        pageNumbers: res.page_numbers || [],
        status: res.status,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      await persistExchange(userMsg, assistantMsg);
    } catch (err: unknown) {
      setError((err as Error)?.message || "Failed to get answer from backend.");
    } finally {
      setSending(false);
    }
  };

  const processAudioBlobOrFile = async (file: File | Blob, filename: string) => {
    setError(null);
    setVoiceProcessing(true);
    setAudioPlayUrl(null);

    try {
      const res = await sendVoiceQuery(file, filename, language, "mp3");
      if (res.status === "STT_ERROR") {
        setError(res.error || "Speech-to-Text failed.");
        return;
      }

      const userMsg: ChatMessage = {
        messageId: `msg_${Date.now()}_vu`,
        role: "user",
        content: res.transcribed_question || "[Voice query]",
        language: res.detected_language || language,
        timestamp: new Date().toISOString(),
      };
      const assistantMsg: ChatMessage = {
        messageId: `msg_${Date.now()}_va`,
        role: "assistant",
        content: res.answer || res.error || "No answer returned.",
        language: res.detected_language || language,
        timestamp: new Date().toISOString(),
        sources: res.sources || [],
        pageNumbers: res.page_numbers || [],
        status: res.status,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      await persistExchange(userMsg, assistantMsg);

      if (res.audio_url) {
        const blobUrl = await fetchProtectedAudioBlobUrl(res.audio_url);
        setAudioPlayUrl(blobUrl);
      } else if (res.error) {
        setError(`Voice note: ${res.error}`);
      }
    } catch (err: unknown) {
      setError((err as Error)?.message || "Voice processing failed.");
    } finally {
      setVoiceProcessing(false);
    }
  };

  const startRecording = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (audioBlob.size === 0) {
          setError("Recorded audio was empty. Please try again.");
          return;
        }
        await processAudioBlobOrFile(audioBlob, "voice_recording.webm");
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError("Microphone permission denied or unavailable.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await processAudioBlobOrFile(file, file.name);
  };

  const handleClearConversation = () => {
    if (
      messages.length > 0 &&
      !window.confirm("Clear the current conversation view?")
    ) {
      return;
    }
    setActiveConversationId(null);
    setMessages([]);
    setAudioPlayUrl(null);
    setError(null);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-7xl gap-5">
      {/* Chat History Sidebar (Desktop) */}
      <aside className="hidden w-64 shrink-0 flex-col rounded-2xl border border-green-100 bg-white p-4 shadow-sm md:flex">
        <button
          type="button"
          onClick={handleClearConversation}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </button>

        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-gray-400">
          {t.nav.chatHistory}
        </p>

        <div className="mt-2 flex-1 space-y-1.5 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="text-xs text-gray-500">No conversations yet.</p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.conversationId}
                type="button"
                onClick={async () => {
                  if (!user) return;
                  setActiveConversationId(conv.conversationId);
                  const loaded = await getConversationMessages(
                    user.uid,
                    conv.conversationId
                  );
                  setMessages(loaded);
                }}
                className={`w-full truncate rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                  activeConversationId === conv.conversationId
                    ? "bg-[#DCFCE7] text-[#166534]"
                    : "text-gray-700 hover:bg-green-50"
                }`}
              >
                {conv.title}
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Main Chat Panel */}
      <div className="flex min-w-0 flex-1 flex-col rounded-2xl border border-green-100 bg-white shadow-sm">
        {/* Chat Top Bar */}
        <div className="flex items-center justify-between border-b border-green-100 px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#14532D]">
              {t.nav.assistant}
            </h2>
            <p className="text-xs text-gray-500">
              Active language: {language} • Grounded RAG + Voice
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearConversation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.actions.clearChat}
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="max-w-lg">
                <h3 className="text-lg font-bold text-[#14532D]">
                  Ask Anything About Your Crops
                </h3>
                <p className="mt-1.5 text-sm text-gray-600">
                  Type a question or use the microphone / audio upload to ask in
                  English, Tamil, Hindi, or Kannada.
                </p>
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendText(q)}
                      className="rounded-xl border border-green-100 bg-[#F8FAF5] p-3 text-left text-xs font-medium text-gray-700 transition hover:border-green-300 hover:bg-white hover:text-[#166534]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.messageId}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                    msg.role === "user"
                      ? "rounded-tr-sm bg-[#166534] text-white"
                      : "rounded-tl-sm border border-green-100 bg-[#F8FAF5] text-gray-800"
                  }`}
                >
                  {msg.status === "INSUFFICIENT_EVIDENCE" && (
                    <div className="mb-2 inline-flex items-center gap-1 rounded-md bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-800">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Insufficient verified evidence
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.role === "assistant" &&
                    msg.sources &&
                    msg.sources.length > 0 && (
                      <div className="mt-3 border-t border-green-200/70 pt-2.5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                          <BookOpen className="h-3.5 w-3.5" />
                          {t.actions.sources}:
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-gray-600">
                          {msg.sources.map((src, idx) => (
                            <li key={`${src.source}-${idx}`}>
                              • {src.source}
                              {src.pages?.length > 0
                                ? ` (PDF pages: ${src.pages.join(", ")})`
                                : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            ))
          )}

          {(sending || voiceProcessing) && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-green-100 bg-[#F8FAF5] px-4 py-3 text-sm text-[#166534]">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.actions.loading}
              </div>
            </div>
          )}

          {audioPlayUrl && (
            <div className="rounded-xl border border-green-200 bg-[#DCFCE7]/50 p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                <Volume2 className="h-4 w-4" />
                Voice Answer Playback
              </p>
              <audio controls src={audioPlayUrl} className="w-full" />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input & Voice Controls */}
        <div className="border-t border-green-100 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".wav,.mp3,.m4a,.ogg,.flac,.webm,.mp4,.mpeg,.mpga"
              onChange={handleFileUpload}
              className="hidden"
            />

            {!recording ? (
              <button
                type="button"
                onClick={startRecording}
                disabled={sending || voiceProcessing}
                title={t.actions.recordVoice}
                className="inline-flex items-center gap-1.5 rounded-xl border border-green-200 bg-[#F8FAF5] px-3 py-2.5 text-xs font-semibold text-[#166534] hover:bg-green-50 disabled:opacity-50"
              >
                <Mic className="h-4 w-4" />
                <span className="hidden sm:inline">{t.actions.recordVoice}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <Square className="h-3.5 w-3.5" />
                {t.actions.stopRecording}
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={sending || voiceProcessing || recording}
              title={t.actions.uploadAudio}
              className="inline-flex items-center gap-1.5 rounded-xl border border-green-200 bg-[#F8FAF5] px-3 py-2.5 text-xs font-semibold text-[#166534] hover:bg-green-50 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">{t.actions.uploadAudio}</span>
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendText();
                }
              }}
              placeholder={t.actions.askPlaceholder}
              disabled={sending || voiceProcessing}
              className="min-w-[180px] flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-green-200"
            />

            <button
              type="button"
              onClick={() => handleSendText()}
              disabled={!input.trim() || sending || voiceProcessing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.actions.send}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AssistantPage() {
  const { language } = useAuth();
  const t = TRANSLATIONS[language];

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.assistant}>
        <Suspense
          fallback={
            <div className="p-6 text-sm text-gray-500">Loading assistant...</div>
          }
        >
          <AssistantContent />
        </Suspense>
      </AppShell>
    </ProtectedRoute>
  );
}
