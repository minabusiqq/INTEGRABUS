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

/**
 * NORMALIZADOR GLOBAL
 * Convierte cualquier valor de formulario en tipos válidos para Firestore.
 * Extrae el 'value' de objetos React Select y limpia strings.
 */
export function normalizeData(data: any) {
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined || value === null) {
      clean[key] = null;
      continue;
    }

    // Caso: Objeto de selector React {label, value}
    if (typeof value === "object" && !Array.isArray(value) && value.value !== undefined) {
      clean[key] = String(value.value);
      continue;
    }

    // Caso: Strings
    if (typeof value === "string") {
      clean[key] = value.trim();
      continue;
    }

    // Caso: Timestamps de Firebase o Objetos Date (no tocar)
    if (typeof value === "object" && (value.seconds !== undefined || value instanceof Date)) {
      clean[key] = value;
      continue;
    }

    // Caso: Arrays (normalizar cada elemento si es necesario)
    if (Array.isArray(value)) {
      clean[key] = value.map(v => (typeof v === 'object' && v !== null && v.value !== undefined) ? String(v.value) : v);
      continue;
    }

    clean[key] = value;
  }

  return clean;
}

/** 🛡️ AGREGAR DOCUMENTO SEGURO */
export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = normalizeData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

/** 🛡️ ACTUALIZAR DOCUMENTO SEGURO */
export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = normalizeData(data);
  const docRef = doc(db, collectionName, String(id));
  return await updateDoc(docRef, cleanData);
}

/** 🛡️ SET DOCUMENTO SEGURO (CON MERGE) */
export async function safeSetDoc(collectionName: string, id: string, data: any) {
  const cleanData = normalizeData(data);
  const docRef = doc(db, collectionName, String(id));
  return await setDoc(docRef, cleanData, { merge: true });
}

/** 🛡️ ELIMINAR DOCUMENTO SEGURO */
export async function safeDeleteDoc(collectionName: string, id: string) {
  const docRef = doc(db, collectionName, String(id));
  return await deleteDoc(docRef);
}
