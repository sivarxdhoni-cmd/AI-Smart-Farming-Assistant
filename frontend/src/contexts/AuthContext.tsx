"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import {
  fetchUserProfile,
  logoutFarmer,
  updateUserProfileDoc,
} from "@/services/auth";
import type { SupportedLanguage, UserProfile } from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  language: SupportedLanguage;
  firebaseReady: boolean;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const LOCAL_LANG_KEY = "smart_farming_language";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [language, setLanguageState] = useState<SupportedLanguage>("English");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(LOCAL_LANG_KEY) as SupportedLanguage | null;
      if (saved && ["English", "Tamil", "Hindi", "Kannada"].includes(saved)) {
        setLanguageState(saved);
      }
    }
  }, []);

  const loadProfile = useCallback(async (firebaseUser: User) => {
    try {
      const userDoc = await fetchUserProfile(firebaseUser.uid);
      if (userDoc) {
        setProfile(userDoc);
        setLanguageState(userDoc.preferredLanguage || "English");
        if (typeof window !== "undefined") {
          window.localStorage.setItem(
            LOCAL_LANG_KEY,
            userDoc.preferredLanguage || "English"
          );
        }
      } else {
        setProfile({
          uid: firebaseUser.uid,
          fullName: firebaseUser.displayName || "Farmer",
          email: firebaseUser.email || "",
          preferredLanguage: "English",
        });
      }
    } catch (error) {
      console.error("Failed to fetch Firestore user profile:", error);
      setProfile({
        uid: firebaseUser.uid,
        fullName: firebaseUser.displayName || "Farmer",
        email: firebaseUser.email || "",
        preferredLanguage: "English",
      });
    }
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfile]);

  const setLanguage = useCallback(
    async (lang: SupportedLanguage) => {
      setLanguageState(lang);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LOCAL_LANG_KEY, lang);
      }
      if (user) {
        setProfile((prev) =>
          prev ? { ...prev, preferredLanguage: lang } : prev
        );
        try {
          await updateUserProfileDoc(user.uid, { preferredLanguage: lang });
        } catch (error) {
          console.error("Failed to persist language to Firestore:", error);
        }
      }
    },
    [user]
  );

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user);
    }
  }, [user, loadProfile]);

  const logout = useCallback(async () => {
    await logoutFarmer();
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        language,
        firebaseReady: isFirebaseConfigured,
        setLanguage,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return ctx;
}
