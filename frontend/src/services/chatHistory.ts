import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { ChatMessage, ConversationSummary } from "@/types/chat";

export async function createConversation(
  uid: string,
  title: string
): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");

  const convRef = await addDoc(collection(db, "users", uid, "conversations"), {
    title: title.slice(0, 80) || "Farming Question",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastMessage: "",
  });

  return convRef.id;
}

export async function saveMessageToConversation(
  uid: string,
  conversationId: string,
  message: ChatMessage
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  const msgRef = doc(
    db,
    "users",
    uid,
    "conversations",
    conversationId,
    "messages",
    message.messageId
  );

  await setDoc(msgRef, {
    messageId: message.messageId,
    role: message.role,
    content: message.content,
    language: message.language,
    timestamp: message.timestamp,
    sources: message.sources ?? [],
    pageNumbers: message.pageNumbers ?? [],
    status: message.status ?? "SUCCESS",
  });

  await updateDoc(doc(db, "users", uid, "conversations", conversationId), {
    updatedAt: serverTimestamp(),
    lastMessage: message.content.slice(0, 140),
  });
}

export async function listUserConversations(
  uid: string
): Promise<ConversationSummary[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "users", uid, "conversations"),
    orderBy("updatedAt", "desc")
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      conversationId: d.id,
      title: String(data.title || "Conversation"),
      createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      lastMessage: String(data.lastMessage || ""),
    };
  });
}

export async function getConversationMessages(
  uid: string,
  conversationId: string
): Promise<ChatMessage[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "users", uid, "conversations", conversationId, "messages"),
    orderBy("timestamp", "asc")
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      messageId: String(data.messageId || d.id),
      role: (data.role as "user" | "assistant") || "user",
      content: String(data.content || ""),
      language: String(data.language || "English"),
      timestamp: String(data.timestamp || new Date().toISOString()),
      sources: Array.isArray(data.sources) ? data.sources : [],
      pageNumbers: Array.isArray(data.pageNumbers) ? data.pageNumbers : [],
      status: data.status ? String(data.status) : undefined,
    };
  });
}

export async function deleteUserConversation(
  uid: string,
  conversationId: string
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  const messagesSnap = await getDocs(
    collection(db, "users", uid, "conversations", conversationId, "messages")
  );
  await Promise.all(messagesSnap.docs.map((m) => deleteDoc(m.ref)));
  await deleteDoc(doc(db, "users", uid, "conversations", conversationId));
}
