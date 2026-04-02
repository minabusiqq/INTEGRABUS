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
 * 🛡️ MOTOR DE PURIFICACIÓN DE DATOS
 * Extrae el 'value' de objetos React Select y convierte otros objetos a JSON string
 * para evitar que Firestore colapse con el error "indexOf is not a function".
 */
export function cleanFirestoreData(data: any) {
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined || value === null) continue;

    // Si es un objeto especial de Firebase (como un Timestamp), lo dejamos pasar
    if (typeof value === "object" && value.seconds !== undefined && value.nanoseconds !== undefined) {
      clean[key] = value;
      continue;
    }

    if (typeof value === "object" && !Array.isArray(value)) {
      // Caso: Objeto de selector React {label, value}
      if (value.value !== undefined) {
        clean[key] = String(value.value);
      } else {
        // Otros objetos se convierten a string para evitar crashes
        clean[key] = JSON.stringify(value);
      }
    } else {
      // Primitivos y Arrays pasan directo (los arrays deben ser de primitivos)
      clean[key] = value;
    }
  }

  return clean;
}

/** 🛡️ AGREGAR DOCUMENTO SEGURO */
export async function safeAddDoc(collectionName: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  return await addDoc(collection(db, collectionName), cleanData);
}

/** 🛡️ ACTUALIZAR DOCUMENTO SEGURO */
export async function safeUpdateDoc(collectionName: string, id: string, data: any) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await updateDoc(docRef, cleanData);
}

/** 🛡️ SET DOCUMENTO SEGURO (CON MERGE) */
export async function safeSetDoc(collectionName: string, id: string, data: any, options = { merge: true }) {
  const cleanData = cleanFirestoreData(data);
  const docRef = doc(db, collectionName, String(id));
  return await setDoc(docRef, cleanData, options);
}

/** 🛡️ ELIMINAR DOCUMENTO SEGURO */
export async function safeDeleteDoc(collectionName: string, id: string) {
  const docRef = doc(db, collectionName, String(id));
  return await deleteDoc(docRef);
}
