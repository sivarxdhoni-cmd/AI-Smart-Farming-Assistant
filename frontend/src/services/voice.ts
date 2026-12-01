import { API_BASE_URL, ApiError, apiRequest, getAuthHeaders } from "@/services/api";
import type { VoiceQueryResponse } from "@/types/farming";

export async function sendVoiceQuery(
  audioFile: File | Blob,
  filename = "recording.webm",
  languageHint?: string,
  outputFormat: "mp3" | "wav" = "mp3"
): Promise<VoiceQueryResponse> {
  const formData = new FormData();
  formData.append("audio", audioFile, filename);
  formData.append("output_format", outputFormat);
  if (languageHint) {
    formData.append("language_hint", languageHint);
  }

  return apiRequest<VoiceQueryResponse>("/api/voice-query", {
    method: "POST",
    body: formData,
  });
}

export async function fetchProtectedAudioBlobUrl(audioUrl: string): Promise<string> {
  const headers = await getAuthHeaders();
  const fullUrl = audioUrl.startsWith("http")
    ? audioUrl
    : `${API_BASE_URL}${audioUrl}`;

  const response = await fetch(fullUrl, { headers });
  if (!response.ok) {
    throw new ApiError("Failed to load generated audio response.", response.status);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
