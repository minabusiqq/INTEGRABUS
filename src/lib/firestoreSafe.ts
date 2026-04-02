'use client';

import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  Timestamp
} from "firebase/firestore";

/**
 * 🔒 LIMPIADOR DE OBJETOS REACT / SELECTORES
 * Extrae el valor de los selectores {label, value} y previene crashes de Firestore.
 */
export function cleanFirestoreData(data: any) {
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined || value === null) continue;

    if (typeof value === "object") {
      // Si es un objeto especial de Firebase (Timestamp), dejarlo pasar
      if (value.seconds !== undefined && value.nanoseconds !== undefined) {
        clean[key] = value;
        continue;
      }
      
      // Si es un objeto Date nativo, convertir a Timestamp
      if (value instanceof Date) {
        clean[key] = Timestamp.fromDate(value);
        continue;
      }

      // Caso: Objeto de selector React {label, value}
      if (value.value !== undefined) {
        clean[key] = String(value.value);
      } else if (Array.isArray(value)) {
        clean[key] = value;
      } else {
        // Para otros objetos, intentar stringify para evitar el error indexOf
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

/**
 * 🛡️ AGREGAR DOCUMENTO SEGURO
 */
export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

/**
 * 🛡️ ACTUALIZAR DOCUMENTO SEGURO
 */
export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await updateDoc(docRef, cleanData);
}

/**
 * 🛡️ SET DOCUMENTO SEGURO (CON MERGE)
 */
export async function safeSetDoc(collectionName: string, id: string, data: any, options = { merge: true }) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await setDoc(docRef, cleanData, options);
}

/**
 * 🛡️ ELIMINAR DOCUMENTO SEGURO
 */
export async function safeDeleteDoc(collectionName: string, id: string) {
  const docRef = doc(db, collectionName, String(id));
  return await deleteDoc(docRef);
}
