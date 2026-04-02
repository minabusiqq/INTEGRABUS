'use client';

/**
 * 🔒 GESTIÓN DE CONDUCTORES V50.0 - BLINDAJE TOTAL
 * REGLA DE ORO: Todo ID es forzado a String para matar el error indexOf.
 * Sincronización absoluta con la base de datos (default).
 */
import { collection, doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  // BLINDAJE: Extracción y limpieza de RUT para ID único
  const rawRut = String(driverData.rut || "");
  const cleanId = String(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim());
  
  if (!cleanId || cleanId === "" || cleanId === "undefined" || cleanId === "[object Object]") {
      throw new Error("RUT inválido para generar ID de documento.");
  }

  // PATRÓN ANTIFALLO: Construcción segmentada de la ruta
  const docRef = doc(collection(db, 'drivers'), cleanId);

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
  const docId = String(id).trim();
  if (!docId || docId === "[object Object]") throw new Error("ID de documento inválido");
  
  const docRef = doc(collection(db, 'drivers'), docId);
  return await updateDoc(docRef, data);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id).trim();
  const docRef = doc(collection(db, 'drivers'), docId);
  return await deleteDoc(docRef);
}
