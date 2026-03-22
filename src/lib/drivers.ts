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
 * REGLA DE ORO: No enviar undefined.
 */
function sanitizeData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (value !== undefined && value !== null) {
            clean[key] = value;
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
  if (!db) throw new Error("Servicio de base de datos no disponible.");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizeData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, "drivers", docId), dataToSave);
  return docId;
}

/**
 * ACTUALIZAR CONDUCTOR - BLINDAJE DE ID
 */
export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Servicio de base de datos no disponible.");
  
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
 * OBTENER DATOS PARA RESPALDO EXCEL
 */
export async function fetchAllDrivers(db: Firestore) {
    if (!db) return [];
    const q = query(collection(db, "drivers"), orderBy("fullName"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            id: String(doc.id)
        };
    });
}
