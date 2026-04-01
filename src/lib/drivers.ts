'use client';

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { sanitizeFirestoreData } from "@/firebase/firestore-sanitizer";

export async function addDriver(db: Firestore, driverData: any) {
  const collectionRef = collection(db, 'drivers');
  const dataToSave = {
    ...driverData,
    createdAt: serverTimestamp(),
  };
  const cleanData = sanitizeFirestoreData(dataToSave);
  return await addDoc(collectionRef, cleanData);
}

export async function updateDriver(db: Firestore, id: string, driverData: any) {
  const docId = String(id);
  const docRef = doc(db, 'drivers', docId);
  const cleanData = sanitizeFirestoreData(driverData);
  await updateDoc(docRef, cleanData);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  await deleteDoc(doc(db, 'drivers', docId));
}
