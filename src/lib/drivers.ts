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

/**
 * PARCHE DEFINITIVO
 * Normalización absoluta de ID para evitar errores de tipo en el SDK de Firebase.
 */
function resolveId(id: any): string {
  if (!id) throw new Error("Driver ID inexistente");

  if (typeof id === "string") return id;

  if (typeof id === "object") {
    if (id.id) return String(id.id);
    if (id._id) return String(id._id);
  }

  return String(id);
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  try {
    const driverData = {
      fullName: String(formData.fullName || "").toUpperCase(),
      rut: String(formData.rut || "").toUpperCase(),
      email: String(formData.email || "").toLowerCase(),
      phone: String(formData.phone || ""),
      status: String(formData.status || "Disponible"),
      address: String(formData.address || ""),
      nationality: String(formData.nationality || "Chilena"),
      sex: String(formData.sex || "Masculino"),
      licenses: Array.isArray(formData.licenses)
        ? formData.licenses.map(String)
        : [],
      birthDate: formData.birthDate || null,
      licenseExpiryDate: formData.licenseExpiryDate || null,
      nextOccupationalExamDate: formData.nextOccupationalExamDate || null,
      proximosExamenesGranAlturaGeografica:
        formData.proximosExamenesGranAlturaGeografica || null,
      proximaEvaluacionPsicolaboral:
        formData.proximaEvaluacionPsicolaboral || null,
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
      fullName: String(formData.fullName || "").toUpperCase(),
      rut: String(formData.rut || "").toUpperCase(),
      email: String(formData.email || "").toLowerCase(),
      phone: String(formData.phone || ""),
      status: String(formData.status || "Disponible"),
      address: String(formData.address || ""),
      nationality: String(formData.nationality || "Chilena"),
      sex: String(formData.sex || "Masculino"),
      licenses: Array.isArray(formData.licenses)
        ? formData.licenses.map(String)
        : [],
      birthDate: formData.birthDate || null,
      licenseExpiryDate: formData.licenseExpiryDate || null,
      nextOccupationalExamDate: formData.nextOccupationalExamDate || null,
      proximosExamenesGranAlturaGeografica:
        formData.proximosExamenesGranAlturaGeografica || null,
      proximaEvaluacionPsicolaboral:
        formData.proximaEvaluacionPsicolaboral || null,
      updatedAt: serverTimestamp(),
    };

    const driverRef = doc(db, "drivers", driverId);
    await updateDoc(driverRef, driverData);
    console.log("Driver actualizado con éxito:", driverId);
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
