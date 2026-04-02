'use client';

import { collection, doc, Firestore, Timestamp, serverTimestamp } from 'firebase/firestore';
import { safeSetDoc, safeUpdateDoc } from './firestoreSafe';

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
    await safeSetDoc(newChecklistRef, dataToSave, { merge: true });
    return newChecklistRef.id;
  } catch (e: any) {
    console.error(`[checklist.ts:addChecklist] Error:`, e);
    throw e;
  }
}

export async function approveChecklist(db: Firestore, id: string, approverName: string, approverRut: string) {
  const checklistDocRef = doc(db, 'checklists', String(id));
  const updateData = {
    status: 'approved' as const,
    approvedBy: String(approverName),
    approverRut: String(approverRut),
    approvedAt: serverTimestamp(),
  };

  await safeUpdateDoc(checklistDocRef, updateData);
}

export async function rejectChecklist(db: Firestore, id: string, reason: string) {
  const checklistDocRef = doc(db, 'checklists', String(id));
  const updateData = {
    status: 'rejected' as const,
    rejectionReason: String(reason),
    approvedAt: serverTimestamp(),
  };
  
  await safeUpdateDoc(checklistDocRef, updateData);
}

export async function deleteChecklist(db: Firestore, id: string) {
  const { deleteDoc } = await import('firebase/firestore');
  await deleteDoc(doc(db, 'checklists', String(id)));
}
