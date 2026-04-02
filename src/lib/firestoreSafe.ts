'use client';

import { addDoc, updateDoc, setDoc, collection, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { sanitizeFirestoreData } from "./firestoreSanitizer";
import { ensureStringId } from "./firestoreId";

/**
 * 🛡️ WRAPPERS SEGUROS PARA FIRESTORE
 * Aplican sanitización de datos y blindaje de IDs automáticamente.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

export async function safeUpdateDoc(collectionName: string, id: any, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = ensureStringId(id);
  return await updateDoc(doc(db, collectionName, docId), cleanData);
}

export async function safeSetDoc(collectionName: string, id: any, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = ensureStringId(id);
  return await setDoc(doc(db, collectionName, docId), cleanData, { merge: true });
}
