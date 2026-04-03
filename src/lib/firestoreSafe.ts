'use client';

import { addDoc, updateDoc, deleteDoc, collection, doc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { sanitizeFirestoreData } from "./firestoreGate";

/**
 * 🛡️ WRAPPERS DE SEGURIDAD FIRESTORE
 * Garantizan que los datos enviados estén sanitizados y libres de objetos React Select o undefined.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

export async function safeSetDoc(collectionName: string, id: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  const ref = doc(db, collectionName, String(id));
  return await setDoc(ref, cleanData, { merge: true });
}

export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  const ref = doc(db, collectionName, String(id));
  return await updateDoc(ref, cleanData);
}

export async function safeDeleteDoc(collectionName: string, id: string) {
  const ref = doc(db, collectionName, String(id));
  return await deleteDoc(ref);
}
