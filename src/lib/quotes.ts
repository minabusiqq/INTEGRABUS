'use client';
import {
  collection,
  doc,
  Firestore,
  addDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { sanitizeFirestoreData } from '@/firebase/firestore-sanitizer';
import type { Quote, QuoteFormData } from './types';

export async function addQuote(
  db: Firestore,
  quoteData: QuoteFormData
): Promise<string> {
  const collectionRef = collection(db, 'quotes');
  const dataToSave = {
    ...quoteData,
    status: quoteData.status || 'Pendiente',
    createdAt: serverTimestamp(),
  };
  try {
    const normalizedData = sanitizeFirestoreData(dataToSave);
    const newDocRef = await addDoc(collectionRef, normalizedData);
    return newDocRef.id;
  } catch (e: any) {
    throw e;
  }
}

export async function updateQuote(
  db: Firestore,
  quoteId: string,
  quoteData: Partial<QuoteFormData>
): Promise<void> {
  const docId = String(quoteId);
  const docRef = doc(db, 'quotes', docId);
  try {
    const normalizedData = sanitizeFirestoreData(quoteData);
    await updateDoc(docRef, normalizedData);
  } catch (e: any) {
    throw e;
  }
}

export async function updateQuoteStatus(
    db: Firestore, 
    quoteId: string, 
    status: Quote['status'], 
    motivoRechazo?: string
) {
    const docId = String(quoteId);
    const docRef = doc(db, 'quotes', docId);
    try {
        const updateData: any = { status };
        if (status === 'Pendiente') {
            updateData.motivoRechazo = null;
        } else if (status === 'Rechazada' && motivoRechazo) {
            updateData.motivoRechazo = String(motivoRechazo);
        }
        const normalizedData = sanitizeFirestoreData(updateData);
        await updateDoc(docRef, normalizedData);
    } catch(e: any) {
        throw e;
    }
}