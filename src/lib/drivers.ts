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
 * LIMPIEZA NUCLEAR DE DATOS
 * Elimina cualquier rastro de undefined que rompa el SDK de Firestore.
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
 * PERSISTENCIA BLINDADA CONDUCTORES
 * Sigue estrictamente la regla: docId = String(id)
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
  
  // REGLA CRITICA: Casting forzado a String para evitar e.indexOf error
  const docId = String(id);
  
  if (!docId || docId === "" || docId === "[object Object]") {
      console.error("FATAL: Se intentó actualizar un conductor con un ID inválido:", id);
      throw new Error("ID de conductor corrupto detectado.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeData({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  // Usamos setDoc con merge para mayor estabilidad en el SDK
  await setDoc(driverRef, dataToUpdate, { merge: true });
}
