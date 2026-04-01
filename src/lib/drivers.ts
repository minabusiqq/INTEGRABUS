'use client';

import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Firestore,
  collection,
} from 'firebase/firestore';
import { sanitizeFirestoreData } from "@/firebase/firestore-sanitizer";

/**
 * REGLA DE ORO — MINABUS @2025
 * 1. IDs siempre como String.
 * 2. setDoc con { merge: true }.
 * 3. Normalización de campos obligatorios.
 */

export async function addDriver(db: Firestore, driverData: any) {
  // Generar un ID basado en el RUT o uno nuevo, pero siempre String
  const id = String(driverData.rut || Date.now()).replace(/\./g, '').replace(/-/g, '').toLowerCase();
  const docRef = doc(db, 'drivers', id);
  
  const dataToSave = {
    ...driverData,
    id: id,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    status: String(driverData.status || "Disponible"),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
    createdAt: serverTimestamp(),
  };

  const cleanData = sanitizeFirestoreData(dataToSave);
  
  try {
    return await setDoc(docRef, cleanData, { merge: true });
  } catch (error) {
    console.error("Error al registrar conductor:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: string, driverData: any) {
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  
  const dataToUpdate = {
    ...driverData,
    fullName: driverData.fullName ? String(driverData.fullName).toUpperCase().trim() : undefined,
    rut: driverData.rut ? String(driverData.rut).toUpperCase().trim() : undefined,
  };

  const cleanData = sanitizeFirestoreData(dataToUpdate);
  return await updateDoc(docRef, cleanData);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
