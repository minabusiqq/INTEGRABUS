'use client';

import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  Firestore,
  deleteDoc as fbDeleteDoc,
} from 'firebase/firestore';
import type { ServiceSchedule } from './types';

/**
 * Agrega un servicio programado limpiando campos nulos.
 */
export async function addSchedule(
  db: Firestore,
  scheduleData: any
): Promise<string> {
  const collectionRef = collection(db, 'schedules');
  
  const cleanedData = Object.fromEntries(
    Object.entries(scheduleData).filter(([_, v]) => v !== undefined && v !== null)
  );

  const dataToSave = {
    ...cleanedData,
    createdAt: serverTimestamp(),
  };

  if (dataToSave.driver2Id === 'none') {
      dataToSave.driver2Id = '';
  }

  const newDocRef = await addDoc(collectionRef, dataToSave);
  return newDocRef.id;
}

/**
 * Actualiza un servicio programado.
 */
export async function updateSchedule(
  db: Firestore,
  scheduleId: string,
  scheduleData: any
): Promise<void> {
  const docRef = doc(db, 'schedules', scheduleId);
  
  const cleanedData = Object.fromEntries(
    Object.entries(scheduleData).filter(([_, v]) => v !== undefined && v !== null)
  );

  if (cleanedData.driver2Id === 'none') {
      cleanedData.driver2Id = '';
  }

  await updateDoc(docRef, cleanedData);
}

/**
 * Actualiza solo el estado de un servicio.
 */
export async function updateScheduleStatus(
  db: Firestore,
  scheduleId: string,
  status: any,
  reason?: string
) {
  const docRef = doc(db, 'schedules', scheduleId);
  const dataToUpdate: any = { status };
  if (reason) dataToUpdate.rejectionReason = reason;
  await updateDoc(docRef, dataToUpdate);
}

/**
 * Elimina un servicio programado.
 */
export async function deleteSchedule(db: Firestore, scheduleId: string): Promise<void> {
  await fbDeleteDoc(doc(db, 'schedules', scheduleId));
}
