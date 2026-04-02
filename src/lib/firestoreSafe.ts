'use client';

import { addDoc, updateDoc, setDoc, doc, collection } from "firebase/firestore";
import { db } from "./firebase";
import { sanitizeFirestore } from "./firestoreSanitizer";
import { ensureStringId } from "./firestoreId";

/**
 * 🔒 WRAPPERS DE SEGURIDAD FIRESTORE
 * Purifican los datos y los IDs antes de cada operación.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestore(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

export async function safeUpdateDoc(collectionName: string, id: any, data: any) {
  const docId = ensureStringId(id);
  if (!docId) throw new Error("ID inválido para actualización");
  const cleanData = sanitizeFirestore(data);
  return await updateDoc(doc(db, collectionName, docId), cleanData);
}

export async function safeSetDoc(collectionName: string, id: any, data: any, options = { merge: true }) {
  const docId = ensureStringId(id);
  if (!docId) throw new Error("ID inválido para setDoc");
  const cleanData = sanitizeFirestore(data);
  return await setDoc(doc(db, collectionName, docId), cleanData, options);
}
