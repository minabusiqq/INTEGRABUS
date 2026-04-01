'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  Firestore,
  updateDoc,
} from 'firebase/firestore';
import { sanitizeFirestoreData } from "@/firebase/firestore-sanitizer";

/**
 * 🔒 BLINDAJE DE SEGURIDAD - CONDUCTORES MINABUS @2025
 * 1. IDs siempre forzados a String puro.
 * 2. Sanitización nuclear de datos antes de Firestore.
 * 3. Normalización de campos obligatorios.
 */

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Instancia de Firestore no válida.");

  // Generar ID basado en RUT normalizado
  const rawRut = String(driverData.rut || "");
  const normalizedId = rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || String(Date.now());
  
  // REGLA DE ORO: ID siempre como String para evitar TypeError: e.indexOf is not a function
  const docId = String(normalizedId);
  const docRef = doc(db, 'drivers', docId);
  
  // Construcción blindada del objeto
  const rawData = {
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: String(driverData.birthDate || "").split('T')[0], // Limpiar formato ISO
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
    createdAt: serverTimestamp(),
  };

  try {
    // Aplicamos sanitización nuclear para eliminar undefined y objetos extraños
    const cleanData = sanitizeFirestoreData(rawData);
    await setDoc(docRef, cleanData, { merge: true });
    return docId;
  } catch (error) {
    console.error("🔴 ERROR CRÍTICO EN addDriver:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: string, driverData: any) {
  if (!db || !id) throw new Error("Faltan parámetros para actualizar.");

  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  // Limpieza y normalización selectiva
  const updatePayload: any = {};
  if (driverData.fullName) updatePayload.fullName = String(driverData.fullName).toUpperCase().trim();
  if (driverData.rut) updatePayload.rut = String(driverData.rut).toUpperCase().trim();
  if (driverData.email) updatePayload.email = String(driverData.email).toLowerCase().trim();
  if (driverData.birthDate) updatePayload.birthDate = String(driverData.birthDate).split('T')[0];
  if (driverData.status) updatePayload.status = String(driverData.status);
  
  // Otros campos
  const optionalFields = ['address', 'phone', 'nationality', 'sex'];
  optionalFields.forEach(field => {
    if (driverData[field]) updatePayload[field] = String(driverData[field]).trim();
  });

  try {
    const cleanData = sanitizeFirestoreData(updatePayload);
    return await updateDoc(docRef, cleanData);
  } catch (error) {
    console.error("🔴 ERROR CRÍTICO EN updateDriver:", error);
    throw error;
  }
}

export async function deleteDriver(db: Firestore, id: string) {
  const { deleteDoc } = await import('firebase/firestore');
  const docId = String(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
