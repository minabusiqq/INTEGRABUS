'use client';
import {
  collection,
  addDoc,
  serverTimestamp,
  Firestore,
  query,
  orderBy,
  limit,
  getDocs,
  deleteDoc,
  doc,
  writeBatch,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { FuelLog } from '@/lib/types';

export type FuelLogData = Omit<FuelLog, 'id' | 'timestamp' | 'kilometersTraveled' | 'litersPerKm' | 'kmPerLiter' | 'vehicleId'> & { lastMileage: number | null };

export async function getLastMileage(db: Firestore, vehicleId: string): Promise<number | null> {
  const fuelLogsRef = collection(db, `vehicles/${vehicleId}/fuelLogs`);
  const q = query(fuelLogsRef, orderBy('mileage', 'desc'), limit(1));
  
  try {
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const lastLog = querySnapshot.docs[0].data() as FuelLog;
      return lastLog.mileage;
    }
    return null;
  } catch (e: any) {
    console.error("Error getting last mileage: ", e);
    // We don't throw a permission error here as it's a read operation
    // and might fail for other reasons. Let the write operation handle permissions.
    return null;
  }
}

export async function addFuelLog(
  db: Firestore,
  vehicleId: string,
  fuelLogData: FuelLogData
): Promise<string> {
  const collectionRef = collection(db, `vehicles/${vehicleId}/fuelLogs`);

  const { mileage, liters, pricePerLiter, lastMileage } = fuelLogData;
  const kilometersTraveled = lastMileage !== null ? mileage - lastMileage : 0;
  
  const dataToSave: Omit<FuelLog, 'id'> = {
    vehicleId,
    timestamp: serverTimestamp(),
    mileage,
    liters,
    pricePerLiter: pricePerLiter || 0,
    kilometersTraveled: kilometersTraveled > 0 ? kilometersTraveled : 0,
    kmPerLiter: kilometersTraveled > 0 && liters > 0 ? kilometersTraveled / liters : 0,
    litersPerKm: kilometersTraveled > 0 && liters > 0 ? (liters / kilometersTraveled) * 100 : 0, // L/100km
    previousMileage: lastMileage ?? 0,
  };

  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[fuel.ts:addFuelLog] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `vehicles/${vehicleId}/fuelLogs`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function deleteFuelLog(
  db: Firestore,
  vehicleId: string,
  logToDelete: FuelLog,
  nextLog: FuelLog | null
) {
  const batch = writeBatch(db);

  // 1. Delete the selected log
  const logToDeleteRef = doc(db, `vehicles/${vehicleId}/fuelLogs`, logToDelete.id);
  batch.delete(logToDeleteRef);

  // 2. If there's a next log, update its `previousMileage` and recalculate its performance
  if (nextLog) {
    const nextLogRef = doc(db, `vehicles/${vehicleId}/fuelLogs`, nextLog.id);
    const newPreviousMileage = logToDelete.previousMileage ?? 0;
    const newKilometersTraveled = nextLog.mileage - newPreviousMileage;

    const updateData: Partial<FuelLog> = {
      previousMileage: newPreviousMileage,
      kilometersTraveled: newKilometersTraveled > 0 ? newKilometersTraveled : 0,
      kmPerLiter: newKilometersTraveled > 0 && nextLog.liters > 0 ? newKilometersTraveled / nextLog.liters : 0,
      litersPerKm: newKilometersTraveled > 0 && nextLog.liters > 0 ? (nextLog.liters / newKilometersTraveled) * 100 : 0,
    };
    
    batch.update(nextLogRef, updateData);
  }

  try {
    await batch.commit();
  } catch (e: any) {
    console.error(`[fuel.ts:deleteFuelLog] Error deleting log and updating next:`, e);
    const permissionError = new FirestorePermissionError({
      path: `vehicles/${vehicleId}/fuelLogs/${logToDelete.id}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
