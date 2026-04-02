'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  collection
} from 'firebase/firestore';

/**
 * 🔒 SISTEMA DE PERSISTENCIA BLINDADO V9.0
 * Eliminación total del error "indexOf" forzando Strings en las rutas.
 */

export async function addDriver(db: any, driverData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no conectada.");

  // Forzamos el ID a ser un String puro para evitar el error indexOf en el SDK
  const rawRut = String(driverData.rut || "");
  const docId = String(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || Date.now());
  
  // Usamos la sintaxis más segura para definir la referencia del documento
  const driverRef = doc(db, "drivers", docId);
  
  const payload = {
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: String(driverData.birthDate || "").split('T')[0],
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(driverRef, payload, { merge: true });
    return docId;
  } catch (error: any) {
    console.error("🔴 Error en persistencia Firestore:", error);
    throw error;
  }
}

export async function updateDriver(db: any, id: string, data: any) {
  if (!db || !id) throw new Error("ID o base de datos no válida.");
  const docId = String(id);
  const driverRef = doc(db, "drivers", docId);
  
  const cleanData: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      cleanData[key] = data[key];
    }
  });

  return await updateDoc(driverRef, cleanData);
}

export async function deleteDriver(db: any, id: string) {
  if (!db || !id) throw new Error("ID o base de datos no válida.");
  const docId = String(id);
  return await deleteDoc(doc(db, "drivers", docId));
}
