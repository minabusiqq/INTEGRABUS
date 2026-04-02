'use client';

import { serverTimestamp, Timestamp } from 'firebase/firestore';
import { safeSetDoc, safeUpdateDoc, safeDeleteDoc } from './firestoreSafe';

/**
 * 🔒 GESTIÓN DE CHECKLIST BLINDADA V4.0
 */
export async function addChecklist({ db: _unused, checklistData }: { db: any, checklistData: any }): Promise<string> {
  // Generar ID único manualmente para usar safeSetDoc
  const id = Math.random().toString(36).substring(2, 15);
  
  const payload = {
    ...checklistData,
    startDate: checklistData.startDate ? Timestamp.fromDate(new Date(checklistData.startDate + 'T12:00:00')) : serverTimestamp(),
    endDate: checklistData.endDate ? Timestamp.fromDate(new Date(checklistData.endDate + 'T12:00:00')) : serverTimestamp(),
    lastMaintenanceDate: checklistData.lastMaintenanceDate ? Timestamp.fromDate(new Date(checklistData.lastMaintenanceDate + 'T12:00:00')) : null,
    createdAt: serverTimestamp(),
    status: 'pending',
  };

  await safeSetDoc('checklists', id, payload);
  return id;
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
  await safeDeleteDoc('checklists', String(id));
}
