'use client';

import { addDoc, updateDoc, setDoc, collection, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { sanitizeFirestoreData } from "./firestoreSanitizer";
import { ensureStringId } from "./firestoreId";

/**
 * 🛡️ WRAPPERS SEGUROS PARA FIRESTORE V3.0
 * Aplican sanitización de datos y blindaje de IDs automáticamente.
 * Garantizan compatibilidad total entre Desarrollo y Producción.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  const colName = String(collectionName);
  
  try {
    return await addDoc(collection(db, colName), cleanData);
  } catch (error: any) {
    console.error(`🔴 Error en safeAddDoc (${colName}):`, error);
    throw error;
  }
}

export async function safeUpdateDoc(
  collectionName: string,
  id: any,
  data: any
) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = ensureStringId(id);
  const colName = String(collectionName);
  
  try {
    return await updateDoc(doc(db, colName, docId), cleanData);
  } catch (error: any) {
    console.error(`🔴 Error en safeUpdateDoc (${colName}/${docId}):`, error);
    throw error;
  }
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

  try {
    return await setDoc(doc(db, colName, docId), cleanData, options);
  } catch (error: any) {
    console.error(`🔴 Error en safeSetDoc (${colName}/${docId}):`, error);
    throw error;
  }
}
