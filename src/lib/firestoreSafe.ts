'use client';

import { addDoc, updateDoc, setDoc } from "firebase/firestore";
import { sanitizeFirestoreData } from "./firestoreSanitizer";

/**
 * 🛡️ WRAPPERS SEGUROS PARA FIRESTORE V3.0
 * Reciben referencias directas y aplican sanitización automática.
 */

export async function safeAddDoc(ref: any, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await addDoc(ref, cleanData);
}

export async function safeUpdateDoc(ref: any, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await updateDoc(ref, cleanData);
}

export async function safeSetDoc(ref: any, data: any, options: any = { merge: true }) {
  const cleanData = sanitizeFirestoreData(data);
  return await setDoc(ref, cleanData, options);
}
