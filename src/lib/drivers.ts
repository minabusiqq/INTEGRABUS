'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  Firestore,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { safeId } from './firestore-id';

/**
 * 🔒 SISTEMA DE PERSISTENCIA BLINDADO V4.0
 * Garantiza la comunicación con Firestore mediante el forzado de IDs a String.
 */

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Firestore instance missing");

  // Normalización del ID (RUT limpio)
  const rawRut = String(driverData.rut || "");
  const docId = safeId(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || Date.now());
  
  const docRef = doc(db, 'drivers', docId);
  
  const payload = {
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: String(driverData.birthDate || "").split('T')[0],
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
    createdAt: serverTimestamp(),
  };

  // setDoc con merge: true es la forma más segura de persistir
  await setDoc(docRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = safeId(id);
  const docRef = doc(db, 'drivers', docId);
  
  const cleanData: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      if (key === 'fullName' || key === 'nationality' || key === 'rut') {
        cleanData[key] = String(data[key]).toUpperCase().trim();
      } else {
        cleanData[key] = String(data[key]).trim();
      }
    }
  });

  return await updateDoc(docRef, cleanData);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = safeId(id);
  return await deleteDoc(doc(db, 'drivers', docId));
}
