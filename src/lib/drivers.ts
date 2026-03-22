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
 * Elimina undefined para evitar que el SDK de Firebase colapse (TypeError: indexOf).
 */
function sanitizeData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (value !== undefined && value !== null) {
            clean[key] = value;
        }
    });
    return clean;
}

/**
 * AGREGAR CONDUCTOR - BLINDAJE DE ID
 * REGLA DE ORO: Forzamos el ID del documento a String.
 */
export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Servicio de base de datos no disponible.");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizeData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  // REGLA CRITICA: El tercer argumento de doc() DEBE ser un string
  await setDoc(doc(db, "drivers", docId), dataToSave);
  return docId;
}

/**
 * ACTUALIZAR CONDUCTOR - BLINDAJE DE ID
 * Evita el error 'indexOf is not a function' forzando String(id).
 */
export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Servicio de base de datos no disponible.");
  
  const docId = String(id);
  if (!docId || docId === "" || docId === "[object Object]") {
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
 * OBTENER DATOS PARA RESPALDO
 */
export async function fetchAllDrivers(db: Firestore) {
    if (!db) return [];
    const q = query(collection(db, "drivers"), orderBy("fullName"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        ...doc.data(),
        id: String(doc.id)
    }));
}
