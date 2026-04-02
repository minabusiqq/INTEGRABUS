import { addDoc, updateDoc, setDoc, collection, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { sanitizeFirestoreData } from "./firestoreSanitizer"

/**
 * 🛡️ WRAPPERS SEGUROS PARA FIRESTORE V2.0
 * Forzado absoluto de IDs como String para erradicar el error 'indexOf'.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  const colName = String(collectionName);
  return await addDoc(collection(db, colName), cleanData);
}

export async function safeUpdateDoc(
  collectionName: string,
  id: string,
  data: any
) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = String(id);
  const colName = String(collectionName);
  
  if (!docId || docId === "undefined" || docId === "[object Object]") {
    throw new Error(`ID de documento inválido para actualización en ${colName}`);
  }

  return await updateDoc(doc(db, colName, docId), cleanData);
}

export async function safeSetDoc(
  collectionName: string,
  id: string,
  data: any,
  options: any = { merge: true }
) {
  const cleanData = sanitizeFirestoreData(data);
  const docId = String(id);
  const colName = String(collectionName);

  if (!docId || docId === "undefined" || docId === "[object Object]") {
    throw new Error(`ID de documento inválido para setDoc en ${colName}`);
  }

  return await setDoc(doc(db, colName, docId), cleanData, options);
}
