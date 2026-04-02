'use client';

import { collection, doc, Firestore } from 'firebase/firestore';
import { safeId } from './safeId';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';

/**
 * 🔒 MOTOR DE CONDUCTORES V400.0 - BLINDAJE CON SANITIZADOR GLOBAL
 */
export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("DATABASE_NOT_READY");
  
  const collectionRef = collection(db, "drivers");
  const payload = {
    ...driverData,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const docRef = await safeAddDoc(collectionRef, payload);
  return docRef.id;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = safeId(id);
  const docRef = doc(db, "drivers", docId);
  
  const payload = {
    ...data,
    updatedAt: new Date()
  };
  
  return await safeUpdateDoc(docRef, payload);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = safeId(id);
  const { deleteDoc } = await import('firebase/firestore');
  return await deleteDoc(doc(db, "drivers", docId));
}
