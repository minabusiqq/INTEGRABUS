'use client';

import { db } from "@/lib/firebase";
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  setDoc 
} from "firebase/firestore";
import { sanitizeForFirestore } from "./firestoreSanitizer";

/**
 * 🛡️ WRAPPERS DE SEGURIDAD FIRESTORE
 * Estos métodos garantizan que la instancia de DB esté lista y los datos estén limpios.
 */

export async function safeAddDoc(collectionName: string, data: any) {
  if (!db) throw new Error('Firestore DB not initialized');
  
  // Limpiar datos antes de enviar
  const sanitizedData = sanitizeForFirestore(data);
  
  const colRef = collection(db, collectionName);
  return await addDoc(colRef, sanitizedData);
}

export async function safeUpdateDoc(collectionName: string, docId: string, data: any) {
  if (!db) throw new Error('Firestore DB not initialized');
  if (!docId) throw new Error('Document ID is required for update');

  // Limpiar datos antes de enviar
  const sanitizedData = sanitizeForFirestore(data);
  
  const docRef = doc(db, collectionName, String(docId));
  return await updateDoc(docRef, sanitizedData);
}

export async function safeSetDoc(collectionName: string, docId: string, data: any) {
    if (!db) throw new Error('Firestore DB not initialized');
    if (!docId) throw new Error('Document ID is required for setDoc');

    // Limpiar datos antes de enviar
    const sanitizedData = sanitizeForFirestore(data);
    
    const docRef = doc(db, collectionName, String(docId));
    return await setDoc(docRef, sanitizedData, { merge: true });
}

export async function safeDeleteDoc(collectionName: string, docId: string) {
  if (!db) throw new Error('Firestore DB not initialized');
  if (!docId) throw new Error('Document ID is required for delete');

  const docRef = doc(db, collectionName, String(docId));
  return await deleteDoc(docRef);
}
