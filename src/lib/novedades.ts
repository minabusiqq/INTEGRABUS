'use client';

import {
  collection,
  doc,
  writeBatch,
  Timestamp,
  Firestore,
  addDoc,
  deleteDoc,
  updateDoc,
  setDoc
} from 'firebase/firestore';
import type { Novedad } from './types';

/**
 * Agrega una novedad limpiando campos undefined para evitar errores de SDK.
 * BLINDAJE: Casting forzado de IDs a String.
 */
export async function addNovedad(
  db: Firestore,
  novedadData: any
): Promise<string> {
  const collectionRef = collection(db, 'novedades');
  
  const cleanedData = Object.fromEntries(
    Object.entries(novedadData).filter(([_, v]) => v !== undefined && v !== null)
  );

  const dataToSave = {
    ...cleanedData,
    createdAt: Timestamp.now(),
    investigationDocs: [],
    planDeAccionDocs: [],
  };

  try {
    const docRef = await addDoc(collectionRef, dataToSave);
    const docId = String(docRef.id);
    
    const historyRef = doc(collection(db, `novedades/${docId}/history`));
    await setDoc(historyRef, {
        timestamp: Timestamp.now(),
        status: novedadData.status || 'alerta_roja',
        user: String(novedadData.createdBy || "Sistema"),
        notes: "Caso creado.",
    });
    return docId;
  } catch (e: any) {
    console.error("Error SDK addNovedad:", e);
    throw e;
  }
}

/**
 * Actualiza una novedad y registra en el historial.
 * BLINDAJE: ID forzado a String para prevenir error indexOf.
 */
export async function updateNovedad(
  db: Firestore,
  id: any,
  updateData: Partial<Novedad>,
  userId: string,
  historyNotes: string
): Promise<void> {
  const novedadId = String(id);
  const novedadRef = doc(db, 'novedades', novedadId);
  const historyRef = doc(collection(db, `novedades/${novedadId}/history`));
  const batch = writeBatch(db);
  
  const cleanedUpdate = Object.fromEntries(
    Object.entries(updateData).filter(([_, v]) => v !== undefined && v !== null)
  );

  batch.update(novedadRef, cleanedUpdate);
  
  batch.set(historyRef, {
    timestamp: Timestamp.now(),
    status: updateData.status || 'investigacion',
    user: String(userId),
    notes: String(historyNotes),
  });
  
  await batch.commit();
}

/**
 * Elimina una novedad.
 * BLINDAJE: ID forzado a String.
 */
export async function deleteNovedad(db: Firestore, id: any): Promise<void> {
  const novedadId = String(id);
  await deleteDoc(doc(db, 'novedades', novedadId));
}
