'use client';

import { collection, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';
import { ensureStringId } from './firestoreId';

/**
 * 🔒 MÓDULO CONDUCTORES RECONSTRUIDO - SIN ERRORES DE TIPO
 */

export async function addDriver(data: any): Promise<string> {
  const payload = {
    fullName: String(data.fullName || "").toUpperCase().trim(),
    rut: String(data.rut || "").toUpperCase().trim(),
    email: String(data.email || "").toLowerCase().trim(),
    address: String(data.address || "").toUpperCase().trim(),
    phone: String(data.phone || "").trim(),
    nationality: String(data.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: data.birthDate ? String(data.birthDate) : null,
    status: String(data.status || "Disponible"),
    sex: String(data.sex || "Masculino"),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return ensureStringId(docRef.id);
}

export async function updateDriver(id: any, data: any) {
  const docId = ensureStringId(id);
  const payload = {
    fullName: String(data.fullName || "").toUpperCase().trim(),
    rut: String(data.rut || "").toUpperCase().trim(),
    email: String(data.email || "").toLowerCase().trim(),
    address: String(data.address || "").toUpperCase().trim(),
    phone: String(data.phone || "").trim(),
    nationality: String(data.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: data.birthDate ? String(data.birthDate) : null,
    status: String(data.status || "Disponible"),
    sex: String(data.sex || "Masculino"),
    updatedAt: serverTimestamp()
  };
  
  return await safeUpdateDoc("drivers", docId, payload);
}

export async function deleteDriver(id: any) {
  const docId = ensureStringId(id);
  if (!docId) return;
  return await deleteDoc(doc(db, "drivers", docId));
}
