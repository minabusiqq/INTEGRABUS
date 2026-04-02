'use client';

import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc, collection } from 'firebase/firestore';
import { safeId } from './safeId';

/**
 * 🔒 MOTOR DE CONDUCTORES V200.0
 * Usa el patrón obligatorio: doc(db, "drivers", safeId(id))
 */
export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("DATABASE_NOT_READY");
  
  // Limpieza del ID basada en el RUT
  const rawId = String(driverData.rut || "").replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const docId = safeId(rawId);
  
  // Patrón solicitado: doc(db, "drivers", safeId(id))
  const docRef = doc(db, "drivers", safeId(docId));

  const payload = {
    ...driverData,
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  
  // Limpieza de undefined para estabilidad del SDK
  const cleanPayload = JSON.parse(JSON.stringify(payload));
  
  await setDoc(docRef, cleanPayload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = safeId(id);
  const docRef = doc(db, "drivers", safeId(docId));
  const cleanData = JSON.parse(JSON.stringify(data));
  
  return await updateDoc(docRef, {
    ...cleanData,
    updatedAt: serverTimestamp()
  });
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = safeId(id);
  return await deleteDoc(doc(db, "drivers", safeId(docId)));
}
