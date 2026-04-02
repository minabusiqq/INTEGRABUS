'use client';

import { serverTimestamp } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc, safeDeleteDoc } from './firestoreSafe';

/**
 * 🔒 MÓDULO CONDUCTORES BLINDADO
 * Uso exclusivo de wrappers seguros para evitar errores de tipo e IDs.
 */

export async function addDriver(data: any): Promise<string> {
  const payload = {
    ...data,
    fullName: String(data.fullName || "").toUpperCase(),
    rut: String(data.rut || "").toUpperCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return String(docRef.id);
}

export async function updateDriver(id: string, data: any) {
  const payload = {
    ...data,
    updatedAt: serverTimestamp()
  };
  return await safeUpdateDoc("drivers", String(id), payload);
}

export async function deleteDriver(id: string) {
  return await safeDeleteDoc("drivers", String(id));
}
