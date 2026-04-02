'use client';
import { collection, serverTimestamp, Firestore } from 'firebase/firestore';
import { safeAddDoc } from './firestoreSafe';

export async function addTalk(
  db: Firestore,
  talkData: any,
  signatureSheetUrl: string | null
): Promise<string> {
  const collectionRef = collection(db, 'talks');
  const dataToSave = {
    ...talkData,
    signatureSheetUrl,
    createdAt: serverTimestamp(),
  };

  const docRef = await safeAddDoc(collectionRef, dataToSave);
  return docRef.id;
}

export async function deleteTalk(db: Firestore, talkId: string): Promise<void> {
    const { deleteDoc, doc } = await import('firebase/firestore');
    const docRef = doc(db, 'talks', String(talkId));
    await deleteDoc(docRef);
}
