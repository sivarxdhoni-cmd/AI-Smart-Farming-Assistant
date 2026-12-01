import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase";
import type { SupportedLanguage, UserProfile } from "@/types/auth";

export function mapFirebaseAuthError(code?: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters long.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password. Please try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return "Authentication failed. Please check your details and try again.";
  }
}

export async function registerFarmer(
  fullName: string,
  email: string,
  password: string,
  preferredLanguage: SupportedLanguage = "English"
): Promise<UserProfile> {
  const auth = getFirebaseAuth();
  const db = getFirebaseDb();
  if (!auth || !db) {
    throw new Error("Firebase is not configured. Check NEXT_PUBLIC_FIREBASE_* env vars.");
  }

  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: fullName.trim() });

  const nowIso = new Date().toISOString();
  const profileData: UserProfile = {
    uid: credential.user.uid,
    fullName: fullName.trim(),
    email: email.trim(),
    preferredLanguage,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await setDoc(doc(db, "users", credential.user.uid), {
    ...profileData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profileData;
}

export async function loginFarmer(email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error("Firebase is not configured. Check NEXT_PUBLIC_FIREBASE_* env vars.");
  }
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function sendFarmerPasswordReset(email: string) {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error("Firebase is not configured.");
  }
  return sendPasswordResetEmail(auth, email.trim());
}

export async function logoutFarmer() {
  const auth = getFirebaseAuth();
  if (!auth) return;
  return signOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirebaseDb();
  if (!db) return null;

  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;

  const data = snap.data();
  return {
    uid,
    fullName: String(data.fullName || ""),
    email: String(data.email || ""),
    preferredLanguage: (data.preferredLanguage as SupportedLanguage) || "English",
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() || undefined,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || undefined,
  };
}

export async function updateUserProfileDoc(
  uid: string,
  updates: Partial<Pick<UserProfile, "fullName" | "preferredLanguage">>
) {
  const db = getFirebaseDb();
  if (!db) return;
  await updateDoc(doc(db, "users", uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}
