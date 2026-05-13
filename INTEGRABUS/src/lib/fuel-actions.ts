import { 
  collection, doc, writeBatch, query, orderBy, limit, getDocs, where, Timestamp, serverTimestamp, deleteDoc 
} from 'firebase/firestore';
import { db as globalDb } from '@/firebase';

const calculatePerformance = (kilometers: number, liters: number) => {
  if (kilometers > 0 && liters > 0) {
    return {
      kmPerLiter: Number((kilometers / liters).toFixed(2)),
      litersPerKm: Number((liters / kilometers).toFixed(2)),
    };
  }
  return { kmPerLiter: 0, litersPerKm: 0 };
};

// AGREGAR CARGA (HISTÓRICA O ACTUAL)
export async function addFuelLog(firestoreInstance: any, vehicleId: string, fuelLogData: any) {
  const db = firestoreInstance || globalDb;
  // RUTA EXACTA DE TU SISTEMA
  const colRef = collection(db, 'vehicles', vehicleId, 'fuelLogs');
  
  // Crear Timestamp real (Esto hace que los datos dejen de ser invisibles)
  const [y, m, d] = fuelLogData.date.split('-').map(Number);
  const [hh, mm] = (fuelLogData.time || '12:00').split(':').map(Number);
  const dateObj = new Date(y, m - 1, d, hh, mm);
  const firebaseTimestamp = Timestamp.fromDate(dateObj);

  try {
    const batch = writeBatch(db);
    const newDocRef = doc(colRef);

    const currentKm = Number(fuelLogData.mileage);
    const liters = Number(fuelLogData.liters);

    // Buscamos anterior para el cálculo de KM/L
    const prevQuery = query(colRef, where('timestamp', '<', firebaseTimestamp), orderBy('timestamp', 'desc'), limit(1));
    const prevSnap = await getDocs(prevQuery);
    const prevLog = prevSnap.empty ? null : prevSnap.docs[0].data();

    const traveled = prevLog ? (currentKm - Number(prevLog.mileage)) : 0;
    const performance = calculatePerformance(traveled > 0 ? traveled : 0, liters);

    batch.set(newDocRef, {
      id: newDocRef.id,
      vehicleId,
      timestamp: firebaseTimestamp, // <--- CAMPO VITAL PARA EL HISTORIAL
      date: String(fuelLogData.date),
      time: String(fuelLogData.time),
      mileage: currentKm,
      liters: liters,
      pricePerLiter: Number(fuelLogData.pricePerLiter || 0),
      ...performance,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (e) { 
    console.error("Error al guardar:", e);
    throw e; 
  }
}

// ELIMINAR CARGA (Corregido para borrar de la sub-colección)
export async function deleteFuelLog(firestoreInstance: any, vehicleId: string, logId: string) {
  const db = firestoreInstance || globalDb;
  try {
    // La ruta debe ser completa: vehicles -> id -> fuelLogs -> logId
    const logRef = doc(db, 'vehicles', vehicleId, 'fuelLogs', logId);
    await deleteDoc(logRef);
    return true;
  } catch (e) { 
    console.error("Error al eliminar:", e);
    throw e; 
  }
}