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
 * LIMPIEZA DE DATOS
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
 * PERSISTENCIA CONDUCTORES
 * REGLA DE ORO: El ID siempre se fuerza a String.
 */
export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Database not available");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  
  const dataToSave = sanitizeData({
    ...formData,
    id: String(newDocRef.id),
    createdAt: serverTimestamp(),
  });

  await setDoc(newDocRef, dataToSave);
  return String(newDocRef.id);
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Database not available");
  
  // BLINDAJE INDEXOF: Forzar casting a String
  const docId = String(id);
  
  if (!docId || docId === "" || docId === "[object Object]") {
      throw new Error("ID de conductor inválido detectado.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeData({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(driverRef, dataToUpdate);
}
