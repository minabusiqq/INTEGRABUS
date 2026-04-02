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
 * 🔒 SISTEMA DE PERSISTENCIA BLINDADO V8.0
 * Forzado de la base de datos (default) para eliminar desincronizaciones.
 */

export async function addDriver(db: any, driverData: any): Promise<string> {
  if (!db) throw new Error("La instancia de base de datos no está lista. Reintente en un momento.");

  // Generamos un ID de texto puro y limpio
  const rawId = String(driverData.rut || "");
  const cleanId = rawId.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || String(Date.now());
  
  // REGLA DE ORO: Usamos la sintaxis de 3 argumentos para máxima compatibilidad con el SDK
  // doc(instancia, nombre_coleccion, id_documento)
  const docRef = doc(db, 'drivers', cleanId);
  
  const payload = {
    id: cleanId,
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
    await setDoc(docRef, payload, { merge: true });
    return cleanId;
  } catch (error: any) {
    console.error("Error en setDoc:", error);
    throw error;
  }
}

export async function updateDriver(db: any, id: string, data: any) {
  if (!db) throw new Error("Base de datos no disponible");
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  const cleanData: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      cleanData[key] = String(data[key]);
    }
  });

  return await updateDoc(docRef, cleanData);
}

export async function deleteDriver(db: any, id: string) {
  if (!db) throw new Error("Base de datos no disponible");
  const docId = String(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
