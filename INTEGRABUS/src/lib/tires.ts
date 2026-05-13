'use client';

import {
  collection,
  addDoc,
  Timestamp,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { TireMeasurementData, TirePosition } from './types';

export interface FullTireMeasurementData extends TireMeasurementData {
    vehicleId: string;
    tirePositionId: TirePosition;
    tirePositionLabel: string;
    measuredAt: Date;
}

export async function addTireMeasurement(
  db: Firestore,
  measurementData: FullTireMeasurementData
): Promise<string> {
  const collectionRef = collection(db, 'vehicles', measurementData.vehicleId, 'tireMeasurements');

  const dataToSave = {
      ...measurementData,
      measuredAt: Timestamp.fromDate(measurementData.measuredAt),
      averageDepth: (measurementData.groove1 + measurementData.groove2 + measurementData.groove3) / 3,
  };

  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[tires.ts:addTireMeasurement] Critical error saving document to Firestore:`, e);
    const permissionError = new FirestorePermissionError({
      path: `vehicles/${measurementData.vehicleId}/tireMeasurements`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
