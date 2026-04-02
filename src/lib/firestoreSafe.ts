'use client';

import { addDoc, updateDoc, setDoc, collection, doc } from "firebase/firestore";
import { db } from "./firebase";
import { sanitizeFirestoreData } from "./firestoreSanitizer";
import { ensureStringId } from "./firestoreId";

/**
 * 🛡️ WRAPPERS DE SEGURIDAD FIRESTORE V4.0
 * Interceptan cada operación para asegurar que los IDs y los Datos sean válidos.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

export async function safeUpdateDoc(collectionName: string, id: any, data: any) {
  const docId = ensureStringId(id);
  if (!docId) throw new Error(`ID inválido para actualización en ${collectionName}`);
  
  const cleanData = sanitizeFirestoreData(data);
  return await updateDoc(doc(db, collectionName, docId), cleanData);
}

export async function safeSetDoc(collectionName: string, id: any, data: any, options = { merge: true }) {
  const docId = ensureStringId(id);
  if (!docId) throw new Error(`ID inválido para setDoc en ${collectionName}`);

  const cleanData = sanitizeFirestoreData(data);
  return await setDoc(doc(db, collectionName, docId), cleanData, options);
}
