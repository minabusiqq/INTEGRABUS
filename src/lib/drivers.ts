'use client';

import { db } from '@/lib/firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';

/**
 * 🔒 SERVICIO MAESTRO DE CONDUCTORES V5.0
 * Funciones de escritura blindadas para producción.
 */

export const addDriver = async (data: any) => {
  if (!db) throw new Error("No hay conexión a la base de datos");
  
  const colRef = collection(db, 'drivers');
  return await addDoc(colRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const updateDriver = async (id: string, data: any) => {
  if (!db) throw new Error("No hay conexión a la base de datos");
  if (!id) throw new Error("ID de conductor no válido");

  const docRef = doc(db, 'drivers', String(id));
  return await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteDriver = async (id: string) => {
  if (!db) throw new Error("No hay conexión a la base de datos");
  if (!id) throw new Error("ID de conductor no válido");

  const docRef = doc(db, 'drivers', String(id));
  return await deleteDoc(docRef);
};
