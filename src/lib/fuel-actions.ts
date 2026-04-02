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
} from 'firebase/firestore';
import { db } from './firebase';
import { ensureStringId } from './firestoreId';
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
      litersPerKm: (liters / kilometers) * 100, // L/100km
    };
  }
  return { kmPerLiter: 0, litersPerKm: 0 };
};

export async function addFuelLog(
  _db_unused: any,
  vehicleId: string,
  fuelLogData: FuelLogFormData
): Promise<void> {
  const safeVehicleId = ensureStringId(vehicleId);
  const collectionRef = collection(db, 'vehicles', safeVehicleId, 'fuelLogs');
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

    const batch = writeBatch(db);
    const newDocRef = doc(collectionRef);

    const previousMileage = prevLog?.mileage ?? 0;
    const kilometersTraveled = fuelLogData.mileage - previousMileage;
    const performance = calculatePerformance(kilometersTraveled, fuelLogData.liters);

    const newLogData = {
      vehicleId: safeVehicleId,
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
    console.error('[addFuelLog] Error:', e);
    throw e;
  }
}

export async function deleteFuelLog(
  _db_unused: any,
  logToDelete: FuelLog
): Promise<void> {
  const safeVehicleId = ensureStringId(logToDelete.vehicleId);
  const logId = ensureStringId(logToDelete.id);
  const collectionRef = collection(db, 'vehicles', safeVehicleId, 'fuelLogs');
  const batch = writeBatch(db);

  batch.delete(doc(collectionRef, logId));

  const nextLogQuery = query(
    collectionRef,
    where('timestamp', '>', logToDelete.timestamp),
    orderBy('timestamp', 'asc'),
    limit(1)
  );

  try {
    const nextLogsSnapshot = await getDocs(nextLogQuery);
    if (!nextLogsSnapshot.empty) {
      const nextLogDoc = nextLogsSnapshot.docs[0];
      const nextLog = nextLogDoc.data() as FuelLog;
      
      const newPreviousMileage = logToDelete.previousMileage ?? 0;
      const newKilometersTraveled = nextLog.mileage - newPreviousMileage;
      const performance = calculatePerformance(newKilometersTraveled, nextLog.liters);

      batch.update(nextLogDoc.ref, {
        previousMileage: newPreviousMileage,
        kilometersTraveled: newKilometersTraveled > 0 ? newKilometersTraveled : 0,
        ...performance,
      });
    }

    await batch.commit();
  } catch (e: any) {
    console.error('[deleteFuelLog] Error:', e);
    throw e;
  }
}

export async function getLastMileage(
  _db_unused: any,
  vehicleId: string
): Promise<number | null> {
  try {
    const fuelLogsRef = collection(db, 'vehicles', ensureStringId(vehicleId), 'fuelLogs');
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
