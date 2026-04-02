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
  const colName = String(collectionName);
  
  return await addDoc(collection(db, colName), cleanData);
}

export async function safeUpdateDoc(
  collectionName: string,
  id: any,
  data: any
) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = ensureStringId(id);
  const colName = String(collectionName);
  
  return await updateDoc(doc(db, colName, docId), cleanData);
}

export async function safeSetDoc(
  collectionName: string,
  id: any,
  data: any,
  options: any = { merge: true }
) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = ensureStringId(id);
  const colName = String(collectionName);

  return await setDoc(doc(db, colName, docId), cleanData, options);
}
