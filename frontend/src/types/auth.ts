export type SupportedLanguage = "English" | "Tamil" | "Hindi" | "Kannada";

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  preferredLanguage: SupportedLanguage;
  createdAt?: string;
  updatedAt?: string;
}
