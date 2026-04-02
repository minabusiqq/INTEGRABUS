'use client';

import { ensureStringId } from './firestoreId';
import { doc, deleteDoc, serverTimestamp, setDoc, updateDoc, collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';

/**
 * 🔒 CRUD DE CONDUCTORES BLINDADO V500.0
 * Regla de Oro: Datos purificados antes de tocar la base de datos (default).
 */
export async function addDriver(data: any): Promise<string> {
  const payload = {
    fullName: String(data.fullName || "").toUpperCase().trim(),
    rut: String(data.rut || "").toUpperCase().trim(),
    email: String(data.email || "").toLowerCase().trim(),
    address: String(data.address || "").toUpperCase().trim(),
    phone: String(data.phone || "").trim(),
    nationality: String(data.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: data.birthDate || null,
    status: String(data.status || "Disponible"),
    sex: String(data.sex || "Masculino"),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, "drivers"), payload);
  return ensureStringId(docRef.id);
}

export async function updateDriver(id: any, data: any) {
  const safeDocId = ensureStringId(id);
  if (!safeDocId) throw new Error("ID de conductor inválido para actualizar");

  const payload = {
    fullName: String(data.fullName || "").toUpperCase().trim(),
    rut: String(data.rut || "").toUpperCase().trim(),
    email: String(data.email || "").toLowerCase().trim(),
    address: String(data.address || "").toUpperCase().trim(),
    phone: String(data.phone || "").trim(),
    nationality: String(data.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: data.birthDate || null,
    status: String(data.status || "Disponible"),
    sex: String(data.sex || "Masculino"),
    updatedAt: serverTimestamp()
  };
  
  return await updateDoc(doc(db, "drivers", safeDocId), payload);
}

export async function deleteDriver(id: any) {
  const safeDocId = ensureStringId(id);
  if (!safeDocId) return;
  const docRef = doc(db, "drivers", safeDocId);
  return await deleteDoc(docRef);
}
