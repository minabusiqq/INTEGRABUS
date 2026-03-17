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
    const historyRef = doc(collection(db, `novedades/${docRef.id}/history`));
    await setDoc(historyRef, {
        timestamp: Timestamp.now(),
        status: novedadData.status || 'alerta_roja',
        user: novedadData.createdBy,
        notes: "Caso creado.",
    });
    return docRef.id;
  } catch (e: any) {
    console.error("Error SDK addNovedad:", e);
    throw e;
  }
}

/**
 * Actualiza una novedad y registra en el historial.
 */
export async function updateNovedad(
  db: Firestore,
  novedadId: string,
  updateData: Partial<Novedad>,
  userId: string,
  historyNotes: string
): Promise<void> {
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
    user: userId,
    notes: historyNotes,
  });
  
  await batch.commit();
}

/**
 * Elimina una novedad.
 */
export async function deleteNovedad(db: Firestore, novedadId: string): Promise<void> {
  await deleteDoc(doc(db, 'novedades', novedadId));
}
