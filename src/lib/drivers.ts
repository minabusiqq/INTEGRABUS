'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  Firestore,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';

/**
 * 🔒 BLINDAJE NIVEL 10 - CONDUCTORES MINABUS
 * Eliminamos cualquier dependencia de sanitizadores externos que causen crashes.
 */

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Firestore no inicializado.");

  // Forzar ID a String puro basado en RUT
  const rawRut = String(driverData.rut || "");
  const docId = rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || String(Date.now());
  
  const docRef = doc(db, 'drivers', String(docId));
  
  // Construcción manual y segura del objeto (Evita undefined)
  const finalPayload = {
    id: String(docId),
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: String(driverData.birthDate || "").split('T')[0],
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, finalPayload, { merge: true });
    return String(docId);
  } catch (error) {
    console.error("🔴 Error en addDriver:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: string, driverData: any) {
  if (!db || !id) throw new Error("ID de conductor no válido.");

  const docRef = doc(db, 'drivers', String(id));
  
  // Update selectivo con casting a String
  const updatePayload: any = {};
  if (driverData.fullName) updatePayload.fullName = String(driverData.fullName).toUpperCase().trim();
  if (driverData.rut) updatePayload.rut = String(driverData.rut).toUpperCase().trim();
  if (driverData.email) updatePayload.email = String(driverData.email).toLowerCase().trim();
  if (driverData.status) updatePayload.status = String(driverData.status);
  if (driverData.birthDate) updatePayload.birthDate = String(driverData.birthDate).split('T')[0];
  
  const strings = ['address', 'phone', 'nationality', 'sex'];
  strings.forEach(key => {
    if (driverData[key]) updatePayload[key] = String(driverData[key]).trim();
  });

  try {
    return await updateDoc(docRef, updatePayload);
  } catch (error) {
    console.error("🔴 Error en updateDriver:", error);
    throw error;
  }
}

export async function deleteDriver(db: Firestore, id: string) {
  if (!db || !id) return;
  return await deleteDoc(doc(db, 'drivers', String(id)));
}
