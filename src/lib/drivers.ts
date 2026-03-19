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
import { safeString } from './utils';

function resolveId(id: any): string {
  if (!id) throw new Error("ID de conductor no válido");
  if (typeof id === "string") return id;
  if (typeof id === "object" && id.id) return String(id.id);
  return String(id);
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  try {
    const driverData = {
      fullName: safeString(formData.fullName).toUpperCase(),
      rut: safeString(formData.rut).toUpperCase(),
      email: safeString(formData.email).toLowerCase(),
      phone: safeString(formData.phone),
      status: safeString(formData.status || "Disponible"),
      address: safeString(formData.address),
      nationality: safeString(formData.nationality || "Chilena"),
      sex: safeString(formData.sex || "Masculino"),
      birthDate: formData.birthDate || null,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "drivers"), driverData);
    return String(docRef.id);
  } catch (error) {
    console.error("ERROR FIREBASE ADD:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  try {
    const driverId = resolveId(id);

    const driverData = {
      fullName: safeString(formData.fullName).toUpperCase(),
      rut: safeString(formData.rut).toUpperCase(),
      email: safeString(formData.email).toLowerCase(),
      phone: safeString(formData.phone),
      status: safeString(formData.status || "Disponible"),
      address: safeString(formData.address),
      nationality: safeString(formData.nationality || "Chilena"),
      sex: safeString(formData.sex || "Masculino"),
      birthDate: formData.birthDate || null,
      updatedAt: serverTimestamp(),
    };

    const driverRef = doc(db, "drivers", driverId);
    await updateDoc(driverRef, driverData);
  } catch (error) {
    console.error("ERROR FIREBASE UPDATE:", error);
    throw error;
  }
}

export async function removeDriver(db: Firestore, id: any) {
  try {
    const driverId = resolveId(id);
    await deleteDoc(doc(db, "drivers", driverId));
  } catch (error) {
    console.error("ERROR FIREBASE DELETE:", error);
  }
}
