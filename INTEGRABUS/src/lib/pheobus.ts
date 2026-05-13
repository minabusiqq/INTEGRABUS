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

/**
 * Adds multiple alcohol test records to Firestore in a single batch.
 * @param db The Firestore instance.
 * @param tests An array of alcohol test data to add.
 */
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
    console.error(`[pheobus.ts:addAlcoholTestsBatch] Error:`, e);
    const permissionError = new FirestorePermissionError({
      path: `alcoholTests`,
      operation: 'create',
      requestResourceData: { batchSize: tests.length },
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e; // Re-throw the original error after emitting our custom one
  }
}

/**
 * Deletes a single alcohol test record from Firestore.
 * @param db The Firestore instance.
 * @param recordId The ID of the alcohol test record to delete.
 */
export async function deleteAlcoholTest(db: Firestore, recordId: string): Promise<void> {
    const docRef = doc(db, 'alcoholTests', recordId);
    try {
        await deleteDoc(docRef);
    } catch (e: any) {
        console.error(`[pheobus.ts:deleteAlcoholTest] Error deleting document:`, e);
        const permissionError = new FirestorePermissionError({
            path: `alcoholTests/${recordId}`,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw e;
    }
}
