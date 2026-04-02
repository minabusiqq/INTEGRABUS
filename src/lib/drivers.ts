'use client';
import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';

/**
 * REGLA DE ORO — AI GUARDRAILS
 * Forzado absoluto de IDs como String para evitar error 'indexOf'.
 */
export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  const rawId = String(driverData.rut || Date.now());
  const docId = String(rawId.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim());
  const docRef = doc(db, 'drivers', docId);
  
  const payload = {
    ...driverData,
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase(),
    rut: String(driverData.rut || "").toUpperCase(),
    status: String(driverData.status || "Disponible"),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
    createdAt: serverTimestamp(),
  };
  
  await setDoc(docRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id);
  return await updateDoc(doc(db, 'drivers', docId), data);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
