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
 * Normalización absoluta de ID para evitar errores en el SDK de Firebase.
 */
function resolveId(id: any): string {
  if (!id) throw new Error("ID de conductor no proporcionado");
  if (typeof id === "string") return id;
  if (typeof id === "object") {
    return String(id.id || id._id || id.uid || "");
  }
  return String(id);
}

/**
 * Limpia y normaliza el objeto de datos para asegurar compatibilidad total con Firestore.
 */
function sanitizeDriverPayload(formData: any) {
  return {
    fullName: String(formData.fullName || "").toUpperCase().trim(),
    rut: String(formData.rut || "").toUpperCase().trim(),
    email: String(formData.email || "").toLowerCase().trim(),
    phone: String(formData.phone || "").trim(),
    status: String(formData.status || "Disponible"),
    address: String(formData.address || "").trim(),
    nationality: String(formData.nationality || "Chilena"),
    sex: String(formData.sex || "Masculino"),
    licenses: Array.isArray(formData.licenses) ? formData.licenses.map(String) : [],
    birthDate: formData.birthDate || null,
    licenseExpiryDate: formData.licenseExpiryDate || null,
    nextOccupationalExamDate: formData.nextOccupationalExamDate || null,
    proximosExamenesGranAlturaGeografica: formData.proximosExamenesGranAlturaGeografica || null,
    proximaEvaluacionPsicolaboral: formData.proximaEvaluacionPsicolaboral || null,
  };
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  try {
    const driverData = {
      ...sanitizeDriverPayload(formData),
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "drivers"), driverData);
    return String(docRef.id);
  } catch (error) {
    console.error("ERROR AL CREAR CONDUCTOR:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  try {
    const driverId = resolveId(id);
    if (!driverId || driverId === "undefined") throw new Error("ID inválido");

    const driverData = sanitizeDriverPayload(formData);
    const driverRef = doc(db, "drivers", driverId);

    await updateDoc(driverRef, driverData);
    console.log("Conductor actualizado correctamente:", driverId);
  } catch (error) {
    console.error("ERROR AL ACTUALIZAR CONDUCTOR:", error);
    throw error;
  }
}

export async function removeDriver(db: Firestore, id: any) {
  try {
    const driverId = resolveId(id);
    await deleteDoc(doc(db, "drivers", driverId));
  } catch (error) {
    console.error("ERROR AL ELIMINAR CONDUCTOR:", error);
  }
}
