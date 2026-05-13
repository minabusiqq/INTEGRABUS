'use client';

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Firestore,
  Timestamp,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Checklist } from './types';

export type ChecklistFormData = Omit<Checklist, 'id' | 'createdAt' | 'status' | 'approvedBy' | 'approverRut' | 'approvedAt' | 'rejectionReason'> & { driverName: string, driverRut: string, vehicleBusNumber: string, vehicleLicensePlate: string };

interface AddChecklistArgs {
    db: Firestore;
    checklistData: ChecklistFormData;
}

export async function addChecklist({ db, checklistData }: AddChecklistArgs): Promise<string> {
  const newChecklistRef = doc(collection(db, 'checklists'));
  
  // Convert date strings from the form to Firestore Timestamps.
  // The input 'YYYY-MM-DD' is treated as local timezone. Appending T00:00:00 ensures it's midnight local time.
  const dataToSave = {
    ...checklistData,
    startDate: Timestamp.fromDate(new Date(checklistData.startDate + 'T00:00:00')),
    endDate: Timestamp.fromDate(new Date(checklistData.endDate + 'T00:00:00')),
    lastMaintenanceDate: Timestamp.fromDate(new Date(checklistData.lastMaintenanceDate + 'T00:00:00')),
    createdAt: serverTimestamp(),
    status: 'pending' as const,
    // Ensure optional text fields are saved as empty strings if not provided
    passengerSeatbeltsObservation: checklistData.passengerSeatbeltsObservation || '',
    tiresObservation: checklistData.tiresObservation || '',
    observations: checklistData.observations || '',
  };

  // Remove admin-only fields to be safe
  delete (dataToSave as any).approvedAt;
  delete (dataToSave as any).approvedBy;
  delete (dataToSave as any).approverRut;
  delete (dataToSave as any).rejectionReason;

  const finalData = Object.fromEntries(
    Object.entries(dataToSave).filter(([_, v]) => v !== undefined)
  );

  try {
    await setDoc(newChecklistRef, finalData);
    return newChecklistRef.id;
  } catch (e: any) {
    console.error(`[checklist.ts:addChecklist] Critical error saving document:`, e);
    // Don't emit permission error here, as it's a public form.
    // Let the error be thrown and caught by the form handler.
    throw e;
  }
}


export async function approveChecklist(
  db: Firestore,
  id: string,
  approverName: string,
  approverRut: string
) {
  const checklistDocRef = doc(db, 'checklists', id);
  const updateData = {
    status: 'approved' as const,
    approvedBy: approverName,
    approverRut: approverRut,
    approvedAt: serverTimestamp(),
  };

  try {
    await updateDoc(checklistDocRef, updateData);
  } catch (e: any) {
    console.error(`[checklist.ts:approveChecklist] Error updating document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `checklists/${id}`,
      operation: 'update',
      requestResourceData: updateData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function rejectChecklist(
  db: Firestore,
  id: string,
  reason: string
) {
  const checklistDocRef = doc(db, 'checklists', id);
  const updateData = {
    status: 'rejected' as const,
    rejectionReason: reason,
    approvedAt: serverTimestamp(), // Use a consistent timestamp field
  };
  
  try {
    await updateDoc(checklistDocRef, updateData);
  } catch (e: any) {
    console.error(`[checklist.ts:rejectChecklist] Error updating document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `checklists/${id}`,
      operation: 'update',
      requestResourceData: updateData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function deleteChecklist(
  db: Firestore,
  id: string
) {
  const checklistDocRef = doc(db, 'checklists', id);
  try {
    await deleteDoc(checklistDocRef);
  } catch (e: any) {
    console.error(`[checklist.ts:deleteChecklist] Error deleting document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `checklists/${id}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
