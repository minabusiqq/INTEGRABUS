'use client';

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  setDoc,
  Firestore,
  serverTimestamp,
} from 'firebase/firestore';

/**
 * RECONSTRUCCIÓN MAESTRA CONDUCTORES
 * Blindaje total contra errores de tipo en el SDK de Firebase.
 */

function cleanDataForFirestore(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (value !== undefined && value !== null) {
            // Aseguramos que los tipos básicos sean correctos
            if (typeof value === 'string') clean[key] = value.trim();
            else clean[key] = value;
        }
    });
    return clean;
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Firestore instance missing");
  
  const dataToSave = cleanDataForFirestore({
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
  return String(docRef.id);
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Firestore instance missing");
  
  // REGLA CRITICA: Casting forzado a String para evitar indexOf error
  const docId = String(id);
  if (docId === "[object Object]" || !docId) throw new Error("Invalid Driver ID");

  const driverRef = doc(db, "drivers", docId);

  const dataToUpdate = cleanDataForFirestore({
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
