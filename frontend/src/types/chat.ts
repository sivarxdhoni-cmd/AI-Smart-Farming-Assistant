import type { SupportedLanguage } from "./auth";

export interface SourceCitation {
  source: string;
  pages: number[];
}

export interface ChatMessage {
  messageId: string;
  role: "user" | "assistant";
  content: string;
  language: SupportedLanguage | string;
  timestamp: string;
  sources?: SourceCitation[];
  pageNumbers?: number[];
  status?: string;
}

export interface ConversationSummary {
  conversationId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
}
