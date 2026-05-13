'use client';
import {
  collection,
  doc,
  Firestore,
  addDoc,
  updateDoc,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Quote } from './types';

export type QuoteFormData = Omit<Quote, 'id'>;

export async function addQuote(
  db: Firestore,
  quoteData: QuoteFormData
): Promise<string> {
  const collectionRef = collection(db, 'quotes');
  
  const dataToSave = {
    ...quoteData,
  };
  
  try {
    const newDocRef = await addDoc(collectionRef, dataToSave);
    return newDocRef.id;
  } catch (e: any) {
    console.error(`[quotes.ts:addQuote] Error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `quotes`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function updateQuoteStatus(db: Firestore, quoteId: string, status: Quote['status']) {
    const docRef = doc(db, 'quotes', quoteId);
    try {
        await updateDoc(docRef, { status });
    } catch(e) {
        console.error(`[quotes.ts:updateQuoteStatus] Error:`, e);
        const permissionError = new FirestorePermissionError({
            path: `quotes/${quoteId}`,
            operation: 'update',
            requestResourceData: { status },
        });
        errorEmitter.emit('permission-error', permissionError);
        throw e;
    }
}
