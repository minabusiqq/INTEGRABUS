'use client';

import {
  collection,
  doc,
  writeBatch,
  query,
  orderBy,
  limit,
  getDocs,
  where,
  Timestamp,
  Firestore,
  addDoc,
  deleteDoc as fbDeleteDoc,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { FuelLog } from './types';

export type FuelLogFormData = {
  date: string;
  time: string;
  mileage: number;
  liters: number;
  pricePerLiter?: number;
};

const calculatePerformance = (kilometers: number, liters: number) => {
  if (kilometers > 0 && liters > 0) {
    return {
      kmPerLiter: kilometers / liters,
      litersPerKm: liters / kilometers,
    };
  }
  return { kmPerLiter: 0, litersPerKm: 0 };
};

export async function addFuelLog(
  db: Firestore,
  vehicleId: string,
  fuelLogData: FuelLogFormData
): Promise<void> {
  const collectionRef = collection(db, 'vehicles', vehicleId, 'fuelLogs');
  const newTimestamp = Timestamp.fromDate(
    new Date(`${fuelLogData.date}T${fuelLogData.time}`)
  );

  const prevLogQuery = query(
    collectionRef,
    where('timestamp', '<', newTimestamp),
    orderBy('timestamp', 'desc'),
    limit(1)
  );
  
  const nextLogQuery = query(
    collectionRef,
    where('timestamp', '>', newTimestamp),
    orderBy('timestamp', 'asc'),
    limit(1)
  );

  try {
    const [prevSnapshot, nextSnapshot] = await Promise.all([
      getDocs(prevLogQuery),
      getDocs(nextLogQuery),
    ]);

    const prevLog = prevSnapshot.empty ? null : (prevSnapshot.docs[0].data() as FuelLog);
    const nextLogDoc = nextSnapshot.empty ? null : nextSnapshot.docs[0];
    const nextLog = nextLogDoc ? (nextLogDoc.data() as FuelLog) : null;

    if (prevLog && fuelLogData.mileage <= prevLog.mileage) {
      throw new Error(`El kilometraje (${fuelLogData.mileage.toLocaleString('es-CL')}) debe ser mayor que el del registro anterior (${prevLog.mileage.toLocaleString('es-CL')}).`);
    }
    if (nextLog && fuelLogData.mileage >= nextLog.mileage) {
      throw new Error(`El kilometraje (${fuelLogData.mileage.toLocaleString('es-CL')}) debe ser menor que el del registro siguiente (${nextLog.mileage.toLocaleString('es-CL')}).`);
    }

    const batch = writeBatch(db);
    const newDocRef = doc(collectionRef);

    const previousMileage = prevLog?.mileage ?? 0;
    const kilometersTraveled = fuelLogData.mileage - previousMileage;
    const performance = calculatePerformance(kilometersTraveled, fuelLogData.liters);

    const newLogData: Omit<FuelLog, 'id'> = {
      vehicleId,
      timestamp: newTimestamp,
      mileage: fuelLogData.mileage,
      liters: fuelLogData.liters,
      pricePerLiter: fuelLogData.pricePerLiter || 0,
      kilometersTraveled: kilometersTraveled > 0 ? kilometersTraveled : 0,
      previousMileage,
      ...performance,
    };

    batch.set(newDocRef, newLogData);

    if (nextLog && nextLogDoc) {
      const nextLogRef = doc(collectionRef, nextLogDoc.id);
      const nextKmsTraveled = nextLog.mileage - fuelLogData.mileage;
      const nextPerformance = calculatePerformance(nextKmsTraveled, nextLog.liters);
      
      batch.update(nextLogRef, {
        previousMileage: fuelLogData.mileage,
        kilometersTraveled: nextKmsTraveled,
        ...nextPerformance,
      });
    }

    await batch.commit();
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
        path: `vehicles/${vehicleId}/fuelLogs`,
        operation: 'create',
        requestResourceData: fuelLogData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function deleteFuelLog(
  db: Firestore,
  logToDelete: FuelLog
): Promise<void> {
  const { vehicleId, id: logId, timestamp, previousMileage } = logToDelete;
  const collectionRef = collection(db, 'vehicles', vehicleId, 'fuelLogs');
  const batch = writeBatch(db);

  const logToDeleteRef = doc(collectionRef, logId);
  batch.delete(logToDeleteRef);

  const nextLogQuery = query(
    collectionRef,
    where('timestamp', '>', timestamp),
    orderBy('timestamp', 'asc'),
    limit(1)
  );

  try {
    const nextLogsSnapshot = await getDocs(nextLogQuery);
    if (!nextLogsSnapshot.empty) {
      const nextLogDoc = nextLogsSnapshot.docs[0];
      const nextLog = nextLogDoc.data() as FuelLog;
      const nextLogRef = nextLogDoc.ref;
      
      const newPreviousMileage = previousMileage ?? 0;
      const newKilometersTraveled = nextLog.mileage - newPreviousMileage;
      const performance = calculatePerformance(newKilometersTraveled, nextLog.liters);

      batch.update(nextLogRef, {
        previousMileage: newPreviousMileage,
        kilometersTraveled: newKilometersTraveled > 0 ? newKilometersTraveled : 0,
        ...performance,
      });
    }

    await batch.commit();

  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: `vehicles/${vehicleId}/fuelLogs/${logId}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function getLastMileage(
  db: Firestore,
  vehicleId: string
): Promise<number | null> {
  try {
    const fuelLogsRef = collection(db, 'vehicles', vehicleId, 'fuelLogs');
    const q = query(fuelLogsRef, orderBy('timestamp', 'desc'), limit(1));
    
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const lastLog = querySnapshot.docs[0].data() as FuelLog;
      return lastLog.mileage;
    }
    return null;
  } catch (e: any) {
    return null;
  }
}
