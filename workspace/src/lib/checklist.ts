'use client';

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Firestore,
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
  
  const dataToSave = {
    ...checklistData,
    createdAt: serverTimestamp(),
    status: 'pending' as const,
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
    const permissionError = new FirestorePermissionError({
      path: `checklists/${newChecklistRef.id}`,
      operation: 'create',
      requestResourceData: finalData,
    });
    errorEmitter.emit('permission-error', permissionError);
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
  } catch (e) {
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
  } catch (e) {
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
