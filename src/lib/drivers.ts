'use client';

/**
 * 🔒 BLINDAJE ESTRUCTURAL CONDUCTORES V15.0
 * 1. Forzado de ID como String para evitar error 'indexOf'.
 * 2. Sincronización absoluta con la base de datos (default).
 * 3. Limpieza de RUT y Nombre para evitar duplicados por formato.
 */

import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc } from 'firebase/firestore';

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no disponible");
  
  // Normalización del ID: RUT sin puntos ni guiones, minúsculas, forzado a String
  const rawRut = String(driverData.rut || "");
  const cleanId = String(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim());
  
  if (!cleanId) throw new Error("RUT inválido para generación de ID");

  const docRef = doc(db, 'drivers', cleanId);
  
  const payload = {
    ...driverData,
    id: cleanId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    status: String(driverData.status || "Disponible"),
    createdAt: serverTimestamp(),
  };
  
  // Usamos merge: true para actualizar si ya existe por error
  await setDoc(docRef, payload, { merge: true });
  return cleanId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  const payload = {
    ...data,
    fullName: data.fullName ? String(data.fullName).toUpperCase().trim() : undefined,
    updatedAt: serverTimestamp(),
  };

  // Limpiamos undefined
  const cleanPayload = Object.fromEntries(
    Object.entries(payload).filter(([_, v]) => v !== undefined)
  );

  return await updateDoc(docRef, cleanPayload);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
