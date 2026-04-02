'use client';

import { serverTimestamp } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc, safeDeleteDoc, normalizeData } from './firestoreSafe';

/**
 * DRIVERS MODULE - BLINDADO
 */

export async function addDriver(data: any): Promise<string> {
  // Normalización específica de negocio para conductores
  const clean = normalizeData(data);

  const payload = {
    ...clean,
    fullName: String(clean.fullName || "").toUpperCase(),
    rut: String(clean.rut || "").toUpperCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await safeAddDoc("drivers", payload);

  return String(docRef.id);
}

export async function updateDriver(id: string, data: any) {
  const clean = normalizeData(data);

  const payload = {
    ...clean,
    fullName: clean.fullName ? String(clean.fullName).toUpperCase() : undefined,
    rut: clean.rut ? String(clean.rut).toUpperCase() : undefined,
    updatedAt: serverTimestamp()
  };

  // Filtrar campos undefined para el update
  const finalPayload = Object.fromEntries(
    Object.entries(payload).filter(([_, v]) => v !== undefined)
  );

  return await safeUpdateDoc("drivers", String(id), finalPayload);
}

export async function deleteDriver(id: string) {
  return await safeDeleteDoc("drivers", String(id));
}
