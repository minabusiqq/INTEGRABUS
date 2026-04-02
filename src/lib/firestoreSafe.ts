'use client';

import { addDoc, updateDoc, setDoc, DocumentReference, CollectionReference, DocumentData } from "firebase/firestore";
import { sanitizeFirestore } from "./firestoreSanitizer";

/**
 * 🛡️ WRAPPER DE SEGURIDAD FIRESTORE
 * Intercepta las escrituras para sanitizar los datos antes del envío.
 */

export async function safeAddDoc(collectionRef: CollectionReference<DocumentData>, data: any) {
  const clean = sanitizeFirestore(data);
  return await addDoc(collectionRef, clean);
}

export async function safeUpdateDoc(docRef: DocumentReference<DocumentData>, data: any) {
  const clean = sanitizeFirestore(data);
  return await updateDoc(docRef, clean);
}

export async function safeSetDoc(docRef: DocumentReference<DocumentData>, data: any, options: any = {}) {
  const clean = sanitizeFirestore(data);
  return await setDoc(docRef, clean, options);
}
