'use client';

/**
 * 🔒 BLINDAJE DE CONDUCTORES V60.0 - PROYECTO UNIFICADO
 * REGLA DE ORO: ID forzado a String puro para eliminar error indexOf.
 * Sincronización con base de datos (default).
 */
import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';

/**
 * Limpia y normaliza los datos para Firestore.
 */
function sanitizeData(data: any) {
  const clean = JSON.parse(JSON.stringify(data));
  // Re-inyectar serverTimestamp si es necesario o usar ISO string para máxima compatibilidad
  return clean;
}

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  // 1. Limpieza absoluta del ID (RUT como Texto)
  const rawRut = String(driverData.rut || "");
  const docId = String(rawRut.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().trim());
  
  if (!docId || docId === "undefined" || docId === "object") {
      throw new Error("RUT_INVALIDO_PARA_ID");
  }

  // 2. Patrón de acceso directo (Evita indexOf al no usar CollectionReference intermedio)
  const docRef = doc(db, 'drivers', docId);

  const payload = {
    ...sanitizeData(driverData),
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    updatedAt: serverTimestamp(),
  };
  
  await setDoc(docRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id).trim();
  const docRef = doc(db, 'drivers', docId);
  return await updateDoc(docRef, sanitizeData(data));
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id).trim();
  const docRef = doc(db, 'drivers', docId);
  return await deleteDoc(docRef);
}
