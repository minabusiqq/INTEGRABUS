'use client';

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  Firestore,
  serverTimestamp,
} from 'firebase/firestore';
import { safeId } from './firestore-id';
import { sanitizeFirestoreData } from '@/firebase/firestore-sanitizer';

/**
 * RECONSTRUCCIÓN MAESTRA CONDUCTORES
 */

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  try {
    const dataToSave = sanitizeFirestoreData({
      fullName: String(formData.fullName || "").toUpperCase(),
      rut: String(formData.rut || "").toUpperCase(),
      email: String(formData.email || "").toLowerCase(),
      phone: String(formData.phone || ""),
      status: String(formData.status || "Disponible"),
      address: String(formData.address || ""),
      nationality: String(formData.nationality || "Chilena"),
      sex: String(formData.sex || "Masculino"),
      birthDate: formData.birthDate || null,
      createdAt: serverTimestamp(),
    });

    const docRef = await addDoc(collection(db, "drivers"), dataToSave);
    return safeId(docRef.id);
  } catch (error) {
    console.error("CRITICAL FIREBASE ADD ERROR:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  try {
    const docId = safeId(id);
    const driverRef = doc(db, "drivers", docId);

    const dataToUpdate = sanitizeFirestoreData({
      fullName: String(formData.fullName || "").toUpperCase(),
      rut: String(formData.rut || "").toUpperCase(),
      email: String(formData.email || "").toLowerCase(),
      phone: String(formData.phone || ""),
      status: String(formData.status || "Disponible"),
      address: String(formData.address || ""),
      nationality: String(formData.nationality || "Chilena"),
      sex: String(formData.sex || "Masculino"),
      birthDate: formData.birthDate || null,
      updatedAt: serverTimestamp(),
    });

    await updateDoc(driverRef, dataToUpdate);
  } catch (error) {
    console.error("CRITICAL FIREBASE UPDATE ERROR:", error);
    throw error;
  }
}

export async function removeDriver(db: Firestore, id: any) {
  try {
    const docId = safeId(id);
    await deleteDoc(doc(db, "drivers", docId));
  } catch (error) {
    console.error("CRITICAL FIREBASE DELETE ERROR:", error);
    throw error;
  }
}
