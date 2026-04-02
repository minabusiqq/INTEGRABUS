'use client';

import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc, collection, addDoc } from 'firebase/firestore';
import { safeId } from './safeId';
import { cleanFirestoreData } from './firestoreSafe';

/**
 * 🔒 MOTOR DE CONDUCTORES V300.0 - MÁXIMA SEGURIDAD
 */
export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("DATABASE_NOT_READY");
  
  const collectionRef = collection(db, "drivers");
  const cleanedPayload = cleanFirestoreData({
    ...driverData,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  // Usamos addDoc para que Firestore genere el ID automáticamente si no se provee uno
  const docRef = await addDoc(collectionRef, cleanedPayload);
  return docRef.id;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = safeId(id);
  const docRef = doc(db, "drivers", docId);
  
  const cleanedData = cleanFirestoreData({
    ...data,
    updatedAt: new Date()
  });
  
  return await updateDoc(docRef, cleanedData);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = safeId(id);
  return await deleteDoc(doc(db, "drivers", docId));
}
