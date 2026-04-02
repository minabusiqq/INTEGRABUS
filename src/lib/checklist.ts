'use client';

import { serverTimestamp, Timestamp } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc, safeDeleteDoc } from './firestoreSafe';

/**
 * CHECKLIST MODULE - BLINDADO
 */

export async function addChecklist({ db: _unused, checklistData }: { db: any, checklistData: any }): Promise<string> {
  const payload = {
    ...checklistData,
    startDate: checklistData.startDate ? Timestamp.fromDate(new Date(checklistData.startDate + 'T12:00:00')) : serverTimestamp(),
    endDate: checklistData.endDate ? Timestamp.fromDate(new Date(checklistData.endDate + 'T12:00:00')) : serverTimestamp(),
    lastMaintenanceDate: checklistData.lastMaintenanceDate ? Timestamp.fromDate(new Date(checklistData.lastMaintenanceDate + 'T12:00:00')) : null,
    createdAt: serverTimestamp(),
    status: 'pending',
  };

  const docRef = await safeAddDoc('checklists', payload);
  return String(docRef.id);
}

export async function approveChecklist(db_unused: any, id: string, approverName: string, approverRut: string) {
  const updateData = {
    status: 'approved',
    approvedBy: String(approverName),
    approverRut: String(approverRut),
    approvedAt: serverTimestamp(),
  };

  await safeUpdateDoc('checklists', String(id), updateData);
}

export async function rejectChecklist(db_unused: any, id: string, reason: string) {
  const updateData = {
    status: 'rejected',
    rejectionReason: String(reason),
    approvedAt: serverTimestamp(),
  };
  
  await safeUpdateDoc('checklists', String(id), updateData);
}

export async function deleteChecklist(db_unused: any, id: string) {
  await safeDeleteDoc('checklists', String(id));
}
