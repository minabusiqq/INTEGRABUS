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
 * 🔒 SISTEMA DE PERSISTENCIA BLINDADO V3.0
 * Garantiza la comunicación con Firestore en entornos de producción.
 */

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no detectada.");

  // Generación de ID Seguro y forzado a String
  const rawRut = String(driverData.rut || "");
  const docId = String(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || Date.now());
  
  const docRef = doc(db, 'drivers', docId);
  
  const payload = {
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

  await setDoc(docRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  const cleanData: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      cleanData[key] = key === 'fullName' || key === 'nationality' ? String(data[key]).toUpperCase() : String(data[key]);
    }
  });

  return await updateDoc(docRef, cleanData);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
