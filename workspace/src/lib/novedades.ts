'use client';

import {
  collection,
  addDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Novedad } from '@/lib/types';

export type NovedadFormData = Omit<Novedad, 'id' | 'createdAt'>;

export async function addNovedad(
  db: Firestore,
  novedadData: NovedadFormData
): Promise<string> {
  const collectionRef = collection(db, 'novedades');

  const dataToSave = {
    ...novedadData,
    createdAt: serverTimestamp(),
  };

  // Ensure optional fields are handled correctly
  if (!dataToSave.driver2Id) delete (dataToSave as any).driver2Id;
  if (!dataToSave.driver2Name) delete (dataToSave as any).driver2Name;
  if (!dataToSave.incidentTypes.includes('Otro')) {
    dataToSave.otherIncidentType = '';
  }
  
  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[novedades.ts:addNovedad] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `novedades`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
