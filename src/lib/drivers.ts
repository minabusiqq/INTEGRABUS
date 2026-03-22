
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
 * BLINDAJE DE DATOS PARA FIRESTORE
 * REGLA DE ORO: Evita undefined y fuerza casting de IDs a String.
 */
function sanitizeData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
                clean[key] = value.map(v => String(v));
            } else {
                clean[key] = value;
            }
        } else {
            clean[key] = "";
        }
    });
    return clean;
}

/**
 * AGREGAR CONDUCTOR - BLINDAJE DE ID
 */
export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no conectada.");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizeData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, "drivers", docId), dataToSave, { merge: true });
  return docId;
}

/**
 * ACTUALIZAR CONDUCTOR - BLINDAJE DE ID
 */
export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Base de datos no conectada.");
  
  const docId = String(id);
  if (!docId || docId === "[object Object]") {
      throw new Error("ID de conductor corrupto detectado.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeData({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(driverRef, dataToUpdate);
}

/**
 * RECUPERACIÓN TOTAL PARA RESPALDO
 */
export async function fetchAllDrivers(db: Firestore) {
    if (!db) return [];
    try {
        const snapshot = await getDocs(query(collection(db, "drivers"), orderBy("fullName")));
        return snapshot.docs.map(doc => ({
            ...doc.data(),
            id: String(doc.id)
        }));
    } catch (error) {
        console.error("Error al recuperar conductores:", error);
        return [];
    }
}
