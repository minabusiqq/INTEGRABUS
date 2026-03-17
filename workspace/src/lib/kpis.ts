'use client';

import {
  collection,
  addDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { KpiEntryData } from '@/lib/types';

export async function addKpiEntry(
  db: Firestore,
  kpiData: KpiEntryData
): Promise<string> {
  const collectionRef = collection(db, `drivers/${kpiData.driverId}/kpiEntries`);

  const dataToSave = {
    ...kpiData,
    createdAt: serverTimestamp(),
  };

  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[kpis.ts:addKpiEntry] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `drivers/${kpiData.driverId}/kpiEntries`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
