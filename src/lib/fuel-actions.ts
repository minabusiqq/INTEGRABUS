import { 
  collection, doc, writeBatch, query, orderBy, limit, getDocs, where, Timestamp, serverTimestamp, deleteDoc 
} from 'firebase/firestore';
import { db as globalDb } from '@/firebase';

// Función para cálculos
const calculatePerformance = (kilometers: number, liters: number) => {
  if (kilometers > 0 && liters > 0) {
    return {
      kmPerLiter: Number((kilometers / liters).toFixed(2)),
      litersPerKm: Number((liters / kilometers).toFixed(2)),
    };
  }
  return { kmPerLiter: 0, litersPerKm: 0 };
};

// AGREGAR CARGA
export async function addFuelLog(firestoreInstance: any, vehicleId: string, fuelLogData: any) {
  const db = firestoreInstance || globalDb;
  const colRef = collection(db, 'vehicles', vehicleId, 'fuelLogs');
  const newTimestamp = Timestamp.fromDate(new Date(`${fuelLogData.date}T${fuelLogData.time || '12:00'}`));

  try {
    const batch = writeBatch(db);
    const prevQuery = query(colRef, where('timestamp', '<', newTimestamp), orderBy('timestamp', 'desc'), limit(1));
    const nextQuery = query(colRef, where('timestamp', '>', newTimestamp), orderBy('timestamp', 'asc'), limit(1));
    const [prevSnap, nextSnap] = await Promise.all([getDocs(prevQuery), getDocs(nextQuery)]);

    const prevLog = prevSnap.empty ? null : prevSnap.docs[0].data();
    const nextLogDoc = nextSnap.empty ? null : nextSnap.docs[0];

    const currentKm = Number(fuelLogData.mileage);
    const liters = Number(fuelLogData.liters);
    const traveled = prevLog ? (currentKm - Number(prevLog.mileage)) : 0;
    const performance = calculatePerformance(traveled > 0 ? traveled : 0, liters);

    const newDocRef = doc(colRef);
    batch.set(newDocRef, {
      id: newDocRef.id,
      vehicleId,
      timestamp: newTimestamp,
      date: fuelLogData.date,
      time: fuelLogData.time,
      mileage: currentKm,
      liters,
      pricePerLiter: Number(fuelLogData.pricePerLiter || 0),
      ...performance,
      createdAt: serverTimestamp(),
    });

    if (nextLogDoc) {
      const nextData = nextLogDoc.data();
      const nextTraveled = Number(nextData.mileage) - currentKm;
      const nextPerf = calculatePerformance(nextTraveled > 0 ? nextTraveled : 0, Number(nextData.liters));
      batch.update(nextLogDoc.ref, { previousMileage: currentKm, kilometersTraveled: nextTraveled, ...nextPerf });
    }

    await batch.commit();
  } catch (e) { throw e; }
}

// ELIMINAR CARGA
export async function deleteFuelLog(firestoreInstance: any, vehicleId: string, logId: string) {
  const db = firestoreInstance || globalDb;
  try {
    const logRef = doc(db, 'vehicles', vehicleId, 'fuelLogs', logId);
    await deleteDoc(logRef);
    return true;
  } catch (e) { throw e; }
}