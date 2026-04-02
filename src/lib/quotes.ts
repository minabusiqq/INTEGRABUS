'use client';
import { collection, doc, Firestore, serverTimestamp } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';

export async function addQuote(
  db: Firestore,
  quoteData: any
): Promise<string> {
  const collectionRef = collection(db, 'quotes');
  const dataToSave = {
    ...quoteData,
    status: quoteData.status || 'Pendiente',
    createdAt: serverTimestamp(),
  };
  const newDocRef = await safeAddDoc(collectionRef, dataToSave);
  return String(newDocRef.id);
}

export async function updateQuote(
  db: Firestore,
  quoteId: string,
  quoteData: any
): Promise<void> {
  const docRef = doc(db, 'quotes', String(quoteId));
  await safeUpdateDoc(docRef, quoteData);
}

export async function updateQuoteStatus(
    db: Firestore, 
    quoteId: string, 
    status: string, 
    motivoRechazo?: string
) {
    const docRef = doc(db, 'quotes', String(quoteId));
    const updateData: any = { 
        status,
        updatedAt: serverTimestamp()
    };
    
    if (status === 'Pendiente') {
        updateData.motivoRechazo = null;
    } else if (status === 'Rechazada' && motivoRechazo) {
        updateData.motivoRechazo = String(motivoRechazo);
    }
    
    await safeUpdateDoc(docRef, updateData);
}
