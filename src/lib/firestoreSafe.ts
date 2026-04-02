'use client';

import { db } from "@/lib/firebase"
import {
collection,
doc,
addDoc,
updateDoc,
deleteDoc,
setDoc
} from "firebase/firestore"

/**
 * 🔒 LIMPIADOR DE OBJETOS REACT / GEMINI
 * Extrae el valor de los selectores {label, value} y previene crashes de Firestore.
 * Mantiene la integridad de Timestamps y FieldValues.
 */
export function cleanFirestoreData(data: any) {
  if (!data || typeof data !== "object") return data;
  
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined || value === null) continue;

    // Si es un objeto especial de Firebase (Timestamp / FieldValue), dejarlo pasar
    if (typeof value === "object" && value !== null) {
      if (value.seconds !== undefined || value._methodName !== undefined) {
        clean[key] = value;
        continue;
      }

      // Caso: Objeto de selector {label, value}
      if (value.value !== undefined) {
        clean[key] = String(value.value);
      } else if (Array.isArray(value)) {
        clean[key] = value.map(item => 
          (typeof item === 'object' && item !== null && item.value !== undefined) 
            ? String(item.value) 
            : item
        );
      } else {
        // Para otros objetos, convertir a string para evitar el error indexOf
        try {
          clean[key] = JSON.stringify(value);
        } catch (e) {
          clean[key] = String(value);
        }
      }
    } else {
      clean[key] = value;
    }
  }

  return clean;
}

/* ADD */
export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  return await addDoc(
    collection(db, collectionName),
    cleanData
  );
}

/* UPDATE */
export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await updateDoc(docRef, cleanData);
}

/* SET (con merge por defecto para máxima seguridad) */
export async function safeSetDoc(collectionName: string, id: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await setDoc(docRef, cleanData, { merge: true });
}

/* DELETE */
export async function safeDeleteDoc(collectionName: string, id: string) {
  return await deleteDoc(
    doc(db, collectionName, String(id))
  );
}
