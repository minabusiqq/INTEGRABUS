
'use client';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Talk } from './types';

export type TalkFormData = Omit<Talk, 'id' | 'createdAt' | 'signatureSheetUrl'>;

export async function addTalk(
  db: Firestore,
  talkData: TalkFormData,
  signatureSheetUrl: string | null
): Promise<string> {
  const collectionRef = collection(db, 'talks');
  
  const dataToSave = {
    ...talkData,
    signatureSheetUrl,
    createdAt: serverTimestamp(),
  };

  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: 'talks',
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function deleteTalk(db: Firestore, talkId: string): Promise<void> {
    const docRef = doc(db, 'talks', talkId);
    try {
        await deleteDoc(docRef);
    } catch(e) {
        const permissionError = new FirestorePermissionError({
            path: `talks/${talkId}`,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw e;
    }
}
