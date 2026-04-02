'use client';

import { ensureStringId } from './firestoreId';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';
import { doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

/**
 * 🔒 CRUD DE CONDUCTORES BLINDADO V300.0
 * Regla de Oro: Datos purificados antes de tocar la base de datos (default).
 */
export async function addDriver(data: any): Promise<string> {
  const payload = {
    ...data,
    fullName: String(data.fullName || "").toUpperCase().trim(),
    rut: String(data.rut || "").toUpperCase().trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return ensureStringId(docRef.id);
}

export async function updateDriver(id: any, data: any) {
  const safeDocId = ensureStringId(id);
  const payload = {
    ...data,
    fullName: String(data.fullName || "").toUpperCase().trim(),
    rut: String(data.rut || "").toUpperCase().trim(),
    updatedAt: serverTimestamp()
  };
  
  return await safeUpdateDoc("drivers", safeDocId, payload);
}

export async function deleteDriver(id: any) {
  const safeDocId = ensureStringId(id);
  const docRef = doc(db, "drivers", safeDocId);
  return await deleteDoc(docRef);
}
