'use client';

import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";

/**
 * 🔒 LIMPIADOR DE OBJETOS REACT
 * Extrae el 'value' de los selectores y evita errores de serialización.
 */
export function cleanFirestoreData(data: any) {
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined || value === null) continue;

    if (typeof value === "object" && !(value instanceof Date) && !('seconds' in value)) {
      if (value.value !== undefined) {
        clean[key] = String(value.value);
      } else {
        clean[key] = JSON.stringify(value);
      }
    } else {
      clean[key] = value;
    }
  }

  return clean;
}

/** 🛡️ ADD SEGURO */
export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

/** 🛡️ UPDATE SEGURO */
export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await updateDoc(docRef, cleanData);
}

/** 🛡️ DELETE SEGURO */
export async function safeDeleteDoc(collectionName: string, id: string) {
  const docRef = doc(db, collectionName, String(id));
  return await deleteDoc(docRef);
}
