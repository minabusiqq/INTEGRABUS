'use client';
import { collection, serverTimestamp, Firestore } from 'firebase/firestore';
import { safeAddDoc } from './firestoreSafe';

export async function addAbsence(
  db: Firestore,
  absenceData: any
): Promise<string> {
  const collectionRef = collection(db, 'absences');
  const dataToSave = {
    ...absenceData,
    createdAt: serverTimestamp(),
  };

  const docRef = await safeAddDoc(collectionRef, dataToSave);
  return docRef.id;
}
