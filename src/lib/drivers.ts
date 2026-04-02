
'use client';

import { doc, deleteDoc, serverTimestamp, updateDoc, collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { safeId } from './safeId';

/**
 * 🔒 CRUD DE CONDUCTORES BLINDADO
 * Saneamiento total de datos antes de entrar a la base de datos.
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
  return safeId(docRef.id);
}

export async function updateDriver(id: any, data: any) {
  const docId = safeId(id);
  if (!docId) throw new Error("ID de conductor inválido");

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
  
  return await updateDoc(doc(db, "drivers", docId), payload);
}

export async function deleteDriver(id: any) {
  const docId = safeId(id);
  if (!docId) return;
  return await deleteDoc(doc(db, "drivers", docId));
}
