'use client';
import {
  collection,
  doc,
  Firestore,
  addDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { sanitizeFirestoreData } from '@/firebase/firestore-sanitizer';
import type { Quote, QuoteFormData } from './types';

/**
 * Agrega una nueva cotización con status inicial Pendiente.
 */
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
    return String(newDocRef.id);
  } catch (e: any) {
    console.error("Error saving quote:", e);
    throw e;
  }
}

/**
 * Actualiza los datos de una cotización existente.
 */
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
    console.error("Error updating quote:", e);
    throw e;
  }
}

/**
 * Actualiza exclusivamente el estado de una cotización.
 */
export async function updateQuoteStatus(
    db: Firestore, 
    quoteId: string, 
    status: Quote['status'], 
    motivoRechazo?: string
) {
    const docId = String(quoteId);
    const docRef = doc(db, 'quotes', docId);
    try {
        const updateData: any = { 
            status,
            updatedAt: serverTimestamp()
        };
        
        if (status === 'Pendiente') {
            updateData.motivoRechazo = null;
        } else if (status === 'Rechazada' && motivoRechazo) {
            updateData.motivoRechazo = String(motivoRechazo);
        }
        
        const normalizedData = sanitizeFirestoreData(updateData);
        await updateDoc(docRef, normalizedData);
    } catch(e: any) {
        console.error("Error changing quote status:", e);
        throw e;
    }
}
