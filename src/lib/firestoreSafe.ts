import { addDoc, updateDoc, setDoc, collection, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { sanitizeFirestoreData } from "./firestoreSanitizer";

/**
 * 🛡️ WRAPPERS SEGUROS PARA FIRESTORE
 * Sustituyen las llamadas directas al SDK para garantizar que los datos estén limpios.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = sanitizeFirestoreData(data);
  return await updateDoc(doc(db, collectionName, id), cleanData);
}

export async function safeSetDoc(collectionName: string, id: string, data: any, options: any = { merge: true }) {
  const cleanData = sanitizeFirestoreData(data);
  return await setDoc(doc(db, collectionName, id), cleanData, options);
}
