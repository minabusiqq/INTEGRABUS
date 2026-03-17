'use client';

import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { ServiceSchedule } from '@/lib/types';

export type ScheduleFormData = Omit<ServiceSchedule, 'id' | 'createdAt'>;

export async function addSchedule(
  db: Firestore,
  scheduleData: ScheduleFormData
): Promise<string> {
  const collectionRef = collection(db, 'schedules');

  const dataToSave = {
    ...scheduleData,
    createdAt: serverTimestamp(),
  };

  // Ensure optional fields that are empty are not saved as empty strings if they are meant to be omitted.
  if (!dataToSave.intermediateStops) delete (dataToSave as any).intermediateStops;
  if (!dataToSave.spotServiceDetails) delete (dataToSave as any).spotServiceDetails;
  if (!dataToSave.driver2Id || dataToSave.driver2Id === 'none') {
      dataToSave.driver2Id = ''; // Store as empty string instead of deleting
  }
  
  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[schedules.ts:addSchedule] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `schedules`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function updateSchedule(
  db: Firestore,
  scheduleId: string,
  scheduleData: Partial<ScheduleFormData>
): Promise<void> {
  const docRef = doc(db, 'schedules', scheduleId);
  
  const dataToUpdate = { ...scheduleData };
  if (!dataToUpdate.driver2Id || dataToUpdate.driver2Id === 'none') {
      dataToUpdate.driver2Id = '';
  }

  try {
    await updateDoc(docRef, dataToUpdate);
  } catch (e: any) {
    console.error(`[schedules.ts:updateSchedule] Critical error updating document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `schedules/${scheduleId}`,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function updateScheduleStatus(
  db: Firestore,
  scheduleId: string,
  status: ServiceSchedule['status'],
  reason?: string
) {
  const docRef = doc(db, 'schedules', scheduleId);
  const dataToUpdate: { status: string, rejectionReason?: string } = { status };
  if (reason) {
    dataToUpdate.rejectionReason = reason;
  }
  try {
    await updateDoc(docRef, dataToUpdate);
  } catch (e: any) {
    console.error(`[schedules.ts:updateScheduleStatus] Error updating status:`, e);
    const permissionError = new FirestorePermissionError({
      path: `schedules/${scheduleId}`,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
