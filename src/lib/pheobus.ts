'use client';
import {
  collection,
  doc,
  writeBatch,
  Firestore,
  deleteDoc,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { AlcoholTest, AlcoholTestUploadData } from './types';

export async function addAlcoholTestsBatch(
  db: Firestore,
  tests: AlcoholTestUploadData[]
): Promise<void> {
  if (tests.length === 0) {
    return;
  }
  
  const batch = writeBatch(db);
  const collectionRef = collection(db, 'alcoholTests');

  tests.forEach(testData => {
    const newDocRef = doc(collectionRef);
    batch.set(newDocRef, testData);
  });

  try {
    await batch.commit();
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: `alcoholTests`,
      operation: 'create',
      requestResourceData: { batchSize: tests.length },
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e; 
  }
}

export async function deleteAlcoholTest(db: Firestore, recordId: string): Promise<void> {
    const docRef = doc(db, 'alcoholTests', recordId);
    try {
        await deleteDoc(docRef);
    } catch (e: any) {
        const permissionError = new FirestorePermissionError({
            path: `alcoholTests/${recordId}`,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw e;
    }
}
