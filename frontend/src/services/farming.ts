import { apiRequest } from "@/services/api";
import type { SupportedLanguage } from "@/types/auth";
import type { RagAskResponse } from "@/types/farming";

export async function askFarmingAssistant(
  question: string,
  preferredLanguage?: SupportedLanguage,
  topK = 5
): Promise<RagAskResponse> {
  return apiRequest<RagAskResponse>("/api/ask", {
    method: "POST",
    body: JSON.stringify({
      question,
      top_k: topK,
      preferred_language: preferredLanguage ?? null,
    }),
  });
}
