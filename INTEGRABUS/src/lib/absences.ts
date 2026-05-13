'use client';
import {
  collection,
  addDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Absence } from './types';

export type AbsenceFormData = Omit<Absence, 'id' | 'createdAt'>;

export async function addAbsence(
  db: Firestore,
  absenceData: AbsenceFormData
): Promise<string> {
  const collectionRef = collection(db, 'absences');

  const dataToSave = {
    ...absenceData,
    createdAt: serverTimestamp(),
  };

  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[absences.ts:addAbsence] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `absences`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
