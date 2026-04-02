'use client';

/**
 * 🔒 GESTIÓN DE CONDUCTORES SINCRONIZADA V40.0
 * Forzado de tipos y normalización absoluta de RUT.
 * Eliminación de error indexOf mediante patrón de colección segmentada.
 */
import { collection, doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  const rawRut = String(driverData.rut || "");
  // El ID es el RUT limpio para unicidad total
  const cleanId = String(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim());
  
  if (!cleanId || cleanId === "" || cleanId === "undefined") {
      throw new Error("RUT inválido para generar ID de documento.");
  }

  // PATRÓN ANTIFALLO: Separamos los segmentos para evitar que Firebase intente procesar objetos
  const driversCollection = collection(db, 'drivers');
  const docRef = doc(driversCollection, cleanId);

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
  const driversCollection = collection(db, 'drivers');
  const docRef = doc(driversCollection, docId);
  return await updateDoc(docRef, data);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id).trim();
  const driversCollection = collection(db, 'drivers');
  const docRef = doc(driversCollection, docId);
  return await deleteDoc(docRef);
}
