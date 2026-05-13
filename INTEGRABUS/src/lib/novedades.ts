'use client';

import {
  collection,
  doc,
  writeBatch,
  Timestamp,
  Firestore,
  addDoc,
  updateDoc,
  setDoc,
  deleteDoc
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Novedad, NovedadFormData, NovedadStatus } from './types';

export type NewNovedadData = Omit<Novedad, 'id' | 'createdAt'>;

export async function addNovedad(
  db: Firestore,
  novedadData: NovedadFormData
): Promise<string> {
  const collectionRef = collection(db, 'novedades');
  
  const dataToSave: Omit<Novedad, 'id'> = {
    ...(novedadData as Omit<Novedad, 'id'>),
    createdAt: Timestamp.now(),
    investigationDocs: [],
    planDeAccionDocs: [],
  };

  try {
    const docRef = await addDoc(collectionRef, dataToSave);
    
    const historyRef = doc(collection(db, `novedades/${docRef.id}/history`));
    await setDoc(historyRef, {
        timestamp: Timestamp.now(),
        status: novedadData.status,
        user: novedadData.createdBy,
        notes: "Caso creado.",
    });

    return docRef.id;
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: `novedades`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function updateNovedad(
  db: Firestore,
  novedadId: string,
  updateData: Partial<Novedad>,
  userId: string,
  historyNotes: string
): Promise<void> {
  const novedadRef = doc(db, 'novedades', novedadId);
  const historyRef = doc(collection(db, `novedades/${novedadId}/history`));
  
  const batch = writeBatch(db);

  batch.update(novedadRef, updateData);

  const historyEntry = {
    timestamp: Timestamp.now(),
    status: updateData.status,
    user: userId,
    notes: historyNotes,
  };
  
  if (updateData.status) {
      batch.set(historyRef, historyEntry);
  }

  try {
    await batch.commit();
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: `novedades/${novedadId}`,
      operation: 'update',
      requestResourceData: updateData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function deleteNovedad(db: Firestore, novedadId: string): Promise<void> {
  const novedadRef = doc(db, 'novedades', novedadId);
  try {
    await deleteDoc(novedadRef);
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: `novedades/${novedadId}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
