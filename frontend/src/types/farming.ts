import type { SourceCitation } from "./chat";

export interface RagAskResponse {
  status: string;
  question: string;
  detected_language: string;
  answer: string;
  sources: SourceCitation[];
  page_numbers: number[];
  retrieval_info: {
    total_retrieved?: number;
    accepted_results?: number;
    quality_status?: string;
    quality_warnings?: string[];
  };
  uid?: string;
  requested_language?: string | null;
}

export interface VoiceQueryResponse {
  status: string;
  transcribed_question: string;
  detected_language: string;
  answer: string;
  audio_path: string | null;
  audio_url: string | null;
  sources: SourceCitation[];
  page_numbers: number[];
  retrieval_info: Record<string, unknown>;
  error?: string;
}
