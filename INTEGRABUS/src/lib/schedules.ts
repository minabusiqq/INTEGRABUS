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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { ServiceSchedule } from './types';

export type ScheduleFormData = Omit<ServiceSchedule, 'id' | 'createdAt'>;

export async function addSchedule(
  db: Firestore,
  scheduleData: ScheduleFormData
): Promise<string> {
  const collectionRef = collection(db, 'schedules');

  const dataToSave: Omit<ServiceSchedule, 'id'> & { createdAt: any } = {
    ...scheduleData,
    createdAt: serverTimestamp(),
  };

  if (!dataToSave.intermediateStops) delete (dataToSave as any).intermediateStops;
  if (!dataToSave.spotServiceDetails) delete (dataToSave as any).spotServiceDetails;
  if (!dataToSave.driver2Id || dataToSave.driver2Id === 'none') {
      dataToSave.driver2Id = '';
  }
  
  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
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
  if (dataToUpdate.driver2Id === 'none') {
      dataToUpdate.driver2Id = '';
  }

  try {
    const finalData = Object.fromEntries(Object.entries(dataToUpdate).filter(([_, v]) => v !== undefined));
    await updateDoc(docRef, finalData);
  } catch (e: any) {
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
    const permissionError = new FirestorePermissionError({
      path: `schedules/${scheduleId}`,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function deleteSchedule(db: Firestore, scheduleId: string): Promise<void> {
  const docRef = doc(db, 'schedules', scheduleId);
  try {
    await fbDeleteDoc(docRef);
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: `schedules/${scheduleId}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
