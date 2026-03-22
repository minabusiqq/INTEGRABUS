'use client';

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  Firestore,
  serverTimestamp,
} from 'firebase/firestore';

/**
 * LIMPIEZA DE DATOS RADICAL
 * Elimina undefined para que el SDK de Firestore no colapse.
 */
function sanitizeData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        if (obj[key] !== undefined && obj[key] !== null) {
            clean[key] = obj[key];
        }
    });
    return clean;
}

/**
 * PERSISTENCIA CONDUCTORES - BLINDAJE TOTAL
 * REGLA DE ORO: El ID siempre se fuerza a String antes de doc().
 */
export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Database not available");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizeData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  await setDoc(newDocRef, dataToSave);
  return docId;
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Database not available");
  
  // BLINDAJE ANTI-CRASH: Forzar casting a String
  const docId = String(id);
  
  if (!docId || docId === "" || docId === "[object Object]") {
      console.error("ERROR CRITICO: Se intentó guardar un conductor con ID inválido:", id);
      throw new Error("ID de conductor inválido detectado en la persistencia.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeData({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(driverRef, dataToUpdate);
}
