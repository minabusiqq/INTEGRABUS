'use client';

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Firestore,
  Timestamp,
} from 'firebase/firestore';
import { sanitizeFirestoreData } from "@/firebase/firestore-sanitizer";

export async function addChecklist({ db, checklistData }: { db: Firestore, checklistData: any }): Promise<string> {
  const newChecklistRef = doc(collection(db, 'checklists'));
  
  const dataToSave = {
    ...checklistData,
    startDate: Timestamp.fromDate(new Date(checklistData.startDate + 'T00:00:00')),
    endDate: Timestamp.fromDate(new Date(checklistData.endDate + 'T00:00:00')),
    lastMaintenanceDate: Timestamp.fromDate(new Date(checklistData.lastMaintenanceDate + 'T00:00:00')),
    createdAt: serverTimestamp(),
    status: 'pending' as const,
  };

  try {
    // Aplicación del Parche Nuclear antes de enviar a Firestore
    const normalizedData = sanitizeFirestoreData(dataToSave);
    await setDoc(newChecklistRef, normalizedData, { merge: true });
    return newChecklistRef.id;
  } catch (e: any) {
    console.error(`[checklist.ts:addChecklist] Error:`, e);
    throw e;
  }
}

export async function approveChecklist(db: Firestore, id: string, approverName: string, approverRut: string) {
  const docId = String(id);
  const checklistDocRef = doc(db, 'checklists', docId);
  const updateData = {
    status: 'approved' as const,
    approvedBy: String(approverName),
    approverRut: String(approverRut),
    approvedAt: serverTimestamp(),
  };

  const cleanData = sanitizeFirestoreData(updateData);
  await updateDoc(checklistDocRef, cleanData);
}

export async function rejectChecklist(db: Firestore, id: string, reason: string) {
  const docId = String(id);
  const checklistDocRef = doc(db, 'checklists', docId);
  const updateData = {
    status: 'rejected' as const,
    rejectionReason: String(reason),
    approvedAt: serverTimestamp(),
  };
  
  const cleanData = sanitizeFirestoreData(updateData);
  await updateDoc(checklistDocRef, cleanData);
}

export async function deleteChecklist(db: Firestore, id: string) {
  const docId = String(id);
  await deleteDoc(doc(db, 'checklists', docId));
}
