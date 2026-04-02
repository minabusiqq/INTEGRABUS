'use client';

import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  where,
  Timestamp,
  writeBatch,
  doc
} from 'firebase/firestore';
import { db } from './firebase';
import { safeAddDoc, safeUpdateDoc, cleanFirestoreData } from './firestoreSafe';

/**
 * 🔒 GESTIÓN DE COMBUSTIBLE BLINDADA V4.0
 */

const calculatePerformance = (kilometers: number, liters: number) => {
  if (kilometers > 0 && liters > 0) {
    return {
      kmPerLiter: kilometers / liters,
      litersPerKm: (liters / kilometers) * 100,
    };
  }
  return { kmPerLiter: 0, litersPerKm: 0 };
};

export async function addFuelLog(
  _db_unused: any,
  vehicleId: string,
  fuelLogData: any
): Promise<void> {
  const safeVehicleId = String(vehicleId);
  const collectionPath = `vehicles/${safeVehicleId}/fuelLogs`;
  const collectionRef = collection(db, 'vehicles', safeVehicleId, 'fuelLogs');
  const newTimestamp = Timestamp.fromDate(
    new Date(`${fuelLogData.date}T${fuelLogData.time}`)
  );

  const prevLogQuery = query(collectionRef, where('timestamp', '<', newTimestamp), orderBy('timestamp', 'desc'), limit(1));
  const nextLogQuery = query(collectionRef, where('timestamp', '>', newTimestamp), orderBy('timestamp', 'asc'), limit(1));

  const [prevSnapshot, nextSnapshot] = await Promise.all([getDocs(prevLogQuery), getDocs(nextLogQuery)]);

  const prevLog = prevSnapshot.empty ? null : prevSnapshot.docs[0].data();
  const nextLogDoc = nextSnapshot.empty ? null : nextSnapshot.docs[0];

  const previousMileage = prevLog?.mileage ?? 0;
  const kilometersTraveled = fuelLogData.mileage - previousMileage;
  const performance = calculatePerformance(kilometersTraveled, fuelLogData.liters);

  const newLogData = {
    ...fuelLogData,
    vehicleId: safeVehicleId,
    timestamp: newTimestamp,
    kilometersTraveled: kilometersTraveled > 0 ? kilometersTraveled : 0,
    previousMileage,
    ...performance,
  };

  const docRef = await safeAddDoc(collectionPath, newLogData);

  if (nextLogDoc) {
    const nextLog = nextLogDoc.data();
    const nextKms = nextLog.mileage - fuelLogData.mileage;
    const nextPerf = calculatePerformance(nextKms, nextLog.liters);
    
    await safeUpdateDoc(collectionPath, nextLogDoc.id, {
      previousMileage: fuelLogData.mileage,
      kilometersTraveled: nextKms,
      ...nextPerf,
    });
  }
}

export async function deleteFuelLog(
  _db_unused: any,
  logToDelete: any
): Promise<void> {
  const safeVehicleId = String(logToDelete.vehicleId);
  const collectionPath = `vehicles/${safeVehicleId}/fuelLogs`;
  const collectionRef = collection(db, 'vehicles', safeVehicleId, 'fuelLogs');

  const nextLogQuery = query(collectionRef, where('timestamp', '>', logToDelete.timestamp), orderBy('timestamp', 'asc'), limit(1));
  const nextLogsSnapshot = await getDocs(nextLogQuery);

  if (!nextLogsSnapshot.empty) {
    const nextLogDoc = nextLogsSnapshot.docs[0];
    const nextLog = nextLogDoc.data();
    const newPrevMileage = logToDelete.previousMileage ?? 0;
    const newKms = nextLog.mileage - newPrevMileage;
    const performance = calculatePerformance(newKms, nextLog.liters);

    await safeUpdateDoc(collectionPath, nextLogDoc.id, {
      previousMileage: newPrevMileage,
      kilometersTraveled: newKms > 0 ? newKms : 0,
      ...performance,
    });
  }

  const { safeDeleteDoc } = await import('./firestoreSafe');
  await safeDeleteDoc(collectionPath, logToDelete.id);
}

export async function getLastMileage(_db: any, vehicleId: string): Promise<number | null> {
  const fuelLogsRef = collection(db, 'vehicles', String(vehicleId), 'fuelLogs');
  const q = query(fuelLogsRef, orderBy('timestamp', 'desc'), limit(1));
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty ? querySnapshot.docs[0].data().mileage : null;
}
