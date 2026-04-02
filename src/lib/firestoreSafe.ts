'use client';

import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  DocumentReference,
  CollectionReference
} from "firebase/firestore";

/**
 * 🔒 LIMPIADOR DE OBJETOS REACT / GEMINI
 * Extrae el valor de los selectores {label, value} y previene crashes de Firestore.
 */
export function cleanFirestoreData(data: any) {
  if (!data || typeof data !== "object") return data;
  
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined || value === null) continue;

    // Si es un objeto especial de Firebase (Timestamp / FieldValue), dejarlo pasar
    if (typeof value === "object" && (value.seconds !== undefined || value._methodName !== undefined)) {
      clean[key] = value;
      continue;
    }

    if (typeof value === "object" && !Array.isArray(value)) {
      // Caso: Objeto de selector {label, value}
      if (value.value !== undefined) {
        clean[key] = String(value.value);
      } else {
        // Para otros objetos, convertir a string para evitar el error indexOf
        try {
          clean[key] = JSON.stringify(value);
        } catch (e) {
          clean[key] = String(value);
        }
      }
    } else if (Array.isArray(value)) {
      clean[key] = value.map(item => (typeof item === 'object' && item.value !== undefined) ? String(item.value) : item);
    } else {
      clean[key] = value;
    }
  }

  return clean;
}

/**
 * 🛡️ ADD DOC SEGURO
 */
export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

/**
 * 🛡️ UPDATE DOC SEGURO
 */
export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await updateDoc(docRef, cleanData);
}

/**
 * 🛡️ SET DOC SEGURO (Merge por defecto)
 */
export async function safeSetDoc(collectionName: string, id: string, data: any, options = { merge: true }) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await setDoc(docRef, cleanData, options);
}

/**
 * 🛡️ DELETE DOC SEGURO
 */
export async function safeDeleteDoc(collectionName: string, id: string) {
  const docRef = doc(db, collectionName, String(id));
  return await deleteDoc(docRef);
}
