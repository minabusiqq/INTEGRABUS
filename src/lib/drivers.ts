'use client';

import { serverTimestamp } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc, safeDeleteDoc } from './firestoreSafe';

/*
MÓDULO CONDUCTORES ESTABLE PARA PRODUCCIÓN

Evita errores de serialización
Evita IDs inválidos
Garantiza ejecución solo en cliente
*/

function cleanString(value: any): string {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

export async function addDriver(data: any): Promise<string> {
  if (!data) throw new Error("Driver data is required");

  const payload = {
    ...data,
    fullName: cleanString(data.fullName).toUpperCase(),
    rut: cleanString(data.rut).toUpperCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await safeAddDoc("drivers", payload);

  if (!docRef || !docRef.id) {
    throw new Error("Failed to create driver document");
  }

  return String(docRef.id);
}

export async function updateDriver(id: string, data: any) {
  const cleanId = cleanString(id);

  if (!cleanId) {
    throw new Error("Invalid driver id");
  }

  const payload = {
    ...data,
    updatedAt: serverTimestamp()
  };

  return await safeUpdateDoc("drivers", cleanId, payload);
}

export async function deleteDriver(id: string) {
  const cleanId = cleanString(id);

  if (!cleanId) {
    throw new Error("Invalid driver id");
  }

  return await safeDeleteDoc("drivers", cleanId);
}
