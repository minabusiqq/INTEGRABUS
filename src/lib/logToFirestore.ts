'use client';

import { addDoc, collection, serverTimestamp, getFirestore } from "firebase/firestore";
import { initializeApp, getApps, getApp } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";

/**
 * Función ultra-segura para reportar errores desde el sitio público a Firestore.
 */
export async function saveLog(level: "INFO" | "WARN" | "ERROR", message: string, context?: any) {
  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const db = getFirestore(app);
    
    await addDoc(collection(db, "system_logs"), {
      level,
      message,
      context: context ? JSON.parse(JSON.stringify(context)) : null,
      timestamp: serverTimestamp(),
      url: typeof window !== 'undefined' ? window.location.href : 'server',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
    });
  } catch (error) {
    // Fallback silencioso para no crear un bucle infinito de errores
    console.error("Critical: Could not save log to Firestore", error);
  }
}
