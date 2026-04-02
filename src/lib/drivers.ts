'use client';

/**
 * 🔒 GESTIÓN DE CONDUCTORES SINCRONIZADA
 * Forzado de tipos y normalización absoluta de RUT para evitar duplicados.
 */
import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';
import { safeId } from './firestore-id';

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  const rawRut = String(driverData.rut || "");
  // El ID es el RUT limpio para unicidad total
  const cleanId = safeId(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim());
  
  const docRef = doc(db, 'drivers', cleanId);
  const payload = {
    ...driverData,
    id: cleanId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    createdAt: serverTimestamp(),
  };
  
  await setDoc(docRef, payload, { merge: true });
  return cleanId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = safeId(id);
  return await updateDoc(doc(db, 'drivers', docId), data);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = safeId(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}