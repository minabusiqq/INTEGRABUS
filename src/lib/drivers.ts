'use client';

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  Firestore,
  serverTimestamp,
} from 'firebase/firestore';

/**
 * PERSISTENCIA BLINDADA CONDUCTORES
 * Sigue estrictamente la regla: docId = String(id)
 * Elimina undefined para evitar crash del SDK.
 */

function cleanData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        if (obj[key] !== undefined && obj[key] !== null) {
            clean[key] = obj[key];
        }
    });
    return clean;
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  const dataToSave = cleanData({
    ...formData,
    createdAt: serverTimestamp(),
  });
  const docRef = await addDoc(collection(db, "drivers"), dataToSave);
  return String(docRef.id);
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  // REGLA CRITICA: Casting forzado a String para evitar indexOf error
  const docId = String(id);
  if (!docId || docId === "[object Object]") {
      throw new Error("ID de conductor inválido detectado en la persistencia.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = cleanData({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(driverRef, dataToUpdate);
}
