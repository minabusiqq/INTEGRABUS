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

/**
 * RECONSTRUCCIÓN MAESTRA CONDUCTORES - SIN SANITIZADORES QUE ROMPAN TIMESTAMPS
 */

function cleanData(obj: any) {
    const newObj: any = {};
    Object.keys(obj).forEach(key => {
        if (obj[key] !== undefined) {
            newObj[key] = obj[key];
        }
    });
    return newObj;
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Firestore instance missing");
  
  const dataToSave = cleanData({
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
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Firestore instance missing");
  const docId = safeId(id);
  const driverRef = doc(db, "drivers", docId);

  const dataToUpdate = cleanData({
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
}
