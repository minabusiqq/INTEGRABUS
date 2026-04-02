'use client';

import { collection, Timestamp, Firestore } from 'firebase/firestore';
import { safeAddDoc } from './firestoreSafe';

export async function addTireMeasurement(
  db: Firestore,
  measurementData: any
): Promise<string> {
  const collectionRef = collection(db, 'vehicles', String(measurementData.vehicleId), 'tireMeasurements');

  const dataToSave = {
      ...measurementData,
      measuredAt: Timestamp.fromDate(measurementData.measuredAt instanceof Date ? measurementData.measuredAt : new Date()),
      averageDepth: (Number(measurementData.groove1) + Number(measurementData.groove2) + Number(measurementData.groove3)) / 3,
  };

  const docRef = await safeAddDoc(collectionRef, dataToSave);
  return docRef.id;
}
