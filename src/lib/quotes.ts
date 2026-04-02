'use client';
import { serverTimestamp } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';

export async function addQuote(
  _db: any,
  quoteData: any
): Promise<string> {
  const dataToSave = {
    ...quoteData,
    status: quoteData.status || 'Pendiente',
    createdAt: serverTimestamp(),
  };
  const newDocRef = await safeAddDoc('quotes', dataToSave);
  return String(newDocRef.id);
}

export async function updateQuote(
  _db: any,
  quoteId: string,
  quoteData: any
): Promise<void> {
  await safeUpdateDoc('quotes', String(quoteId), quoteData);
}

export async function updateQuoteStatus(
    _db: any, 
    quoteId: string, 
    status: string, 
    motivoRechazo?: string
) {
    const updateData: any = { 
        status,
        updatedAt: serverTimestamp()
    };
    
    if (status === 'Pendiente') {
        updateData.motivoRechazo = null;
    } else if (status === 'Rechazada' && motivoRechazo) {
        updateData.motivoRechazo = String(motivoRechazo);
    }
    
    await safeUpdateDoc('quotes', String(quoteId), updateData);
}
