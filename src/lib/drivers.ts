'use client';

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  Firestore,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore';

/**
 * LIMPIEZA DE DATOS
 * Elimina undefined para evitar errores en el SDK de Firestore.
 */
function sanitizeData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        if (obj[key] !== undefined && obj[key] !== null) {
            clean[key] = obj[key];
        }
    });
    return clean;
}

/**
 * PERSISTENCIA CONDUCTORES - BLINDAJE TOTAL
 * REGLA DE ORO: El ID siempre se fuerza a String antes de doc().
 */
export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no disponible");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizeData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  await setDoc(newDocRef, dataToSave);
  return docId;
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Base de datos no disponible");
  
  // BLINDAJE: Forzar casting a String del ID
  const docId = String(id);
  
  if (!docId || docId === "" || docId === "[object Object]") {
      throw new Error("ID de conductor inválido detectado.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeData({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(driverRef, dataToUpdate);
}

/**
 * FUNCIÓN DE RESPALDO
 * Obtiene todos los conductores para exportación local.
 */
export async function exportAllDrivers(db: Firestore) {
    if (!db) return [];
    const q = query(collection(db, "drivers"), orderBy("fullName"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
    }));
}
