'use client';

import { collection, doc, Firestore, Timestamp, serverTimestamp } from 'firebase/firestore';
import { safeSetDoc, safeUpdateDoc } from './firestoreSafe';
import { sanitizeFirestoreData } from './firestoreSanitizer';

/**
 * 🔒 GESTIÓN DE CHECKLIST BLINDADA
 */
export async function addChecklist({ db, checklistData }: { db: any, checklistData: any }): Promise<string> {
  const { db: firebaseDb } = await import('./firebase');
  const newChecklistRef = doc(collection(firebaseDb, 'checklists'));
  
  const payload = sanitizeFirestoreData({
    ...checklistData,
    startDate: checklistData.startDate ? Timestamp.fromDate(new Date(checklistData.startDate + 'T12:00:00')) : serverTimestamp(),
    endDate: checklistData.endDate ? Timestamp.fromDate(new Date(checklistData.endDate + 'T12:00:00')) : serverTimestamp(),
    lastMaintenanceDate: checklistData.lastMaintenanceDate ? Timestamp.fromDate(new Date(checklistData.lastMaintenanceDate + 'T12:00:00')) : null,
    createdAt: serverTimestamp(),
    status: 'pending',
  });

  await safeSetDoc('checklists', newChecklistRef.id, payload);
  return newChecklistRef.id;
}

export async function approveChecklist(db: any, id: string, approverName: string, approverRut: string) {
  const updateData = {
    status: 'approved',
    approvedBy: String(approverName),
    approverRut: String(approverRut),
    approvedAt: serverTimestamp(),
  };

  await safeUpdateDoc('checklists', String(id), updateData);
}

export async function rejectChecklist(db: any, id: string, reason: string) {
  const updateData = {
    status: 'rejected',
    rejectionReason: String(reason),
    approvedAt: serverTimestamp(),
  };
  
  await safeUpdateDoc('checklists', String(id), updateData);
}

export async function deleteChecklist(db: any, id: string) {
  const { deleteDoc, doc } = await import('firebase/firestore');
  const { db: firebaseDb } = await import('./firebase');
  await deleteDoc(doc(firebaseDb, 'checklists', String(id)));
}
