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
 * REGLA DE ORO — AI GUARDRAILS
 * Garantiza que el ID sea siempre un string para evitar error indexOf en el SDK.
 */
function resolveId(id: any): string {
  if (!id) return "";
  if (typeof id === "string") return id;
  if (typeof id === "object" && id.id) return String(id.id);
  const strId = String(id);
  if (strId === "[object Object]") return "";
  return strId;
}

/**
 * Limpia el objeto de valores undefined antes de enviarlo a Firestore
 */
function cleanData(data: any) {
  const result: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && typeof data[key] !== 'function') {
      result[key] = data[key];
    }
  });
  return result;
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  try {
    const driverData = cleanData({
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

    const docRef = await addDoc(collection(db, "drivers"), driverData);
    return String(docRef.id);
  } catch (error) {
    console.error("ERROR FIREBASE ADD:", error);
    throw error;
  }
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  try {
    const docId = resolveId(id);
    if (!docId || docId === "") {
      throw new Error("ID de conductor inválido para actualizar");
    }

    const driverData = cleanData({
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

    // MANTATORY PATTERN FROM GUARDRAILS: Asegurar ID como String
    const driverRef = doc(db, "drivers", docId);
    await updateDoc(driverRef, driverData);
  } catch (error) {
    console.error("ERROR FIREBASE UPDATE:", error);
    throw error;
  }
}

export async function removeDriver(db: Firestore, id: any) {
  try {
    const docId = resolveId(id);
    if (!docId) return;
    await deleteDoc(doc(db, "drivers", docId));
  } catch (error) {
    console.error("ERROR FIREBASE DELETE:", error);
  }
}
