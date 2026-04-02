'use client';
    
import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  DocumentSnapshot,
} from 'firebase/firestore';

/**
 * 🔒 HOOK DE DOCUMENTO BLINDADO V100.0
 * Se asegura que el ID sea siempre un String puro.
 */
export function useDoc<T = any>(docRef: DocumentReference<DocumentData> | null | undefined) {
  const [data, setData] = useState<(T & { id: string }) | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!docRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = onSnapshot(docRef, (snapshot: DocumentSnapshot<DocumentData>) => {
      if (snapshot.exists()) {
        setData({ 
          ...(snapshot.data() as T), 
          id: String(snapshot.id) 
        });
      } else {
        setData(null);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("❌ ERROR FIRESTORE DOC:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [docRef]);

  return { data, isLoading };
}
