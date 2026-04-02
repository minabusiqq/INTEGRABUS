'use client';
import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';

/**
 * 🔒 BLINDAJE TOTAL CONDUCTORES V12.0
 * Forzado absoluto de IDs como String para evitar error 'indexOf'.
 * Normalización de campos para base de datos limpia.
 */
export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Firestore instance is undefined");
  
  // Limpieza agresiva del ID para evitar el error indexOf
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
  
  // setDoc con merge:true es la regla de oro del proyecto
  await setDoc(docRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id);
  if (!db || !docId) return;
  return await updateDoc(doc(db, 'drivers', docId), data);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  if (!db || !docId) return;
  return await deleteDoc(doc(db, 'drivers', docId));
}
