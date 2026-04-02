'use client';

import { serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';
import { ensureStringId } from './firestoreId';

/**
 * 🔒 MÓDULO CONDUCTORES BLINDADO
 */

export async function addDriver(data: any): Promise<string> {
  const payload = {
    fullName: String(data.fullName || "").toUpperCase(),
    rut: String(data.rut || "").toUpperCase(),
    email: String(data.email || "").toLowerCase(),
    phone: String(data.phone || ""),
    status: String(data.status || "Disponible"),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return ensureStringId(docRef.id);
}

export async function updateDriver(id: any, data: any) {
  const docId = ensureStringId(id);
  const payload = {
    ...data,
    updatedAt: serverTimestamp()
  };
  return await safeUpdateDoc("drivers", docId, payload);
}

export async function deleteDriver(id: any) {
  const docId = ensureStringId(id);
  if (!docId) return;
  return await deleteDoc(doc(db, "drivers", docId));
}
