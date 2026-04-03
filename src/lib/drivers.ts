import { db } from './firebase'; 
import { collection, doc, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

/**
 * 🛡️ MÓDULO CONDUCTORES - ACCESO DIRECTO BASTIONADO
 */

// FUNCIÓN PARA AGREGAR CONDUCTOR
export const addDriver = async (data: any) => {
  if (!db) throw new Error("No hay conexión a la base de datos");
  const colRef = collection(db, 'drivers');
  return await addDoc(colRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

// FUNCIÓN PARA ACTUALIZAR CONDUCTOR
export const updateDriver = async (id: string, data: any) => {
  if (!db) throw new Error("No hay conexión a la base de datos");
  const docRef = doc(db, 'drivers', id);
  return await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};
