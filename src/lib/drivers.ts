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
 * REGLA DE ORO — MINABUS @2025
 * 1. IDs siempre como String.
 * 2. setDoc con { merge: true }.
 * 3. Normalización de campos obligatorios para evitar errores de tipo.
 */

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  // Generar un ID basado en el RUT, forzado a String y normalizado
  const rawRut = String(driverData.rut || "");
  const id = rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || String(Date.now());
  
  // Garantizamos que el ID es un String puro para evitar: indexOf is not a function
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  // Construcción limpia del objeto para evitar valores undefined que rompen Firestore
  const dataToSave = {
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "Chilena").trim(),
    birthDate: String(driverData.birthDate || ""),
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
    createdAt: serverTimestamp(),
  };

  try {
    // Usamos merge: true para persistencia robusta
    await setDoc(docRef, dataToSave, { merge: true });
    return docId;
  } catch (error) {
    console.error("🔴 CRITICAL ERROR IN addDriver:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: string, driverData: any) {
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  // Limpiamos los datos antes de actualizar
  const dataToUpdate: any = {};
  if (driverData.fullName) dataToUpdate.fullName = String(driverData.fullName).toUpperCase().trim();
  if (driverData.rut) dataToUpdate.rut = String(driverData.rut).toUpperCase().trim();
  if (driverData.email) dataToUpdate.email = String(driverData.email).toLowerCase().trim();
  if (driverData.address) dataToUpdate.address = String(driverData.address).trim();
  if (driverData.phone) dataToUpdate.phone = String(driverData.phone).trim();
  if (driverData.nationality) dataToUpdate.nationality = String(driverData.nationality).trim();
  if (driverData.birthDate) dataToUpdate.birthDate = String(driverData.birthDate);
  if (driverData.status) dataToUpdate.status = String(driverData.status);
  if (driverData.sex) dataToUpdate.sex = String(driverData.sex);
  if (driverData.licenses) dataToUpdate.licenses = Array.isArray(driverData.licenses) ? driverData.licenses : [];

  try {
    return await updateDoc(docRef, dataToUpdate);
  } catch (error) {
    console.error("🔴 CRITICAL ERROR IN updateDriver:", error);
    throw error;
  }
}
