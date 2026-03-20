'use client';
    
import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  DocumentSnapshot,
} from 'firebase/firestore';

type WithId<T> = T & { id: string };

export function useDoc<T = any>(memoizedDocRef: DocumentReference<DocumentData> | null | undefined) {
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(memoizedDocRef, (snapshot: DocumentSnapshot<DocumentData>) => {
      if (snapshot.exists()) {
        // REGLA CRITICA: ID forzado a String en la fuente para evitar indexOf error
        setData({ 
          ...(snapshot.data() as T), 
          id: String(snapshot.id) 
        } as WithId<T>);
      } else {
        setData(null);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("useDoc Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [memoizedDocRef]);

  return { data, isLoading };
}
