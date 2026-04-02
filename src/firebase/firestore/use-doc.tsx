'use client';
    
import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  DocumentSnapshot,
} from 'firebase/firestore';

type WithId<T> = T & { id: string };

/**
 * Hook de Documento Blindado V4.0
 * Garantiza que el ID sea siempre una cadena para evitar fallos de hidratación.
 */
export function useDoc<T = any>(docRef: DocumentReference<DocumentData> | null | undefined) {
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!docRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(docRef, (snapshot: DocumentSnapshot<DocumentData>) => {
      if (snapshot.exists()) {
        setData({ 
          ...(snapshot.data() as T), 
          id: String(snapshot.id) 
        } as WithId<T>);
      } else {
        setData(null);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Critical Firestore Document Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [docRef]);

  return { data, isLoading };
}
