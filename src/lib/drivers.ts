'use client';

import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc, collection } from 'firebase/firestore';
import { safeId } from './firestore-id';

/**
 * 🔒 MOTOR DE CONDUCTORES SANEADO V100.0
 * Sincronización absoluta con base de datos (default).
 * REGLA DE ORO: ID blindado como String para eliminar indexOf error.
 */
export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("DATABASE_NOT_READY");
  
  // Limpieza absoluta del ID (RUT como Texto)
  const rawRut = String(driverData.rut || "").trim();
  const docId = safeId(rawRut.replace(/[^a-zA-Z0-9]/g, '').toLowerCase());
  
  const colRef = collection(db, 'drivers');
  const docRef = doc(colRef, docId);

  const payload = {
    ...driverData,
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: rawRut.toUpperCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  
  // Eliminamos cualquier propiedad undefined para evitar crash del SDK
  const cleanPayload = JSON.parse(JSON.stringify(payload));
  
  await setDoc(docRef, cleanPayload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = safeId(id);
  const docRef = doc(collection(db, 'drivers'), docId);
  const cleanData = JSON.parse(JSON.stringify(data));
  return await updateDoc(docRef, {
    ...cleanData,
    updatedAt: serverTimestamp()
  });
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = safeId(id);
  return await deleteDoc(doc(collection(db, 'drivers'), docId));
}
