'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';

export type WithId<T> = T & { id: string };

/**
 * Hook de Colección Blindado.
 * Asegura la inyección del ID del documento según PARCHE OBLIGATORIO.
 */
export function useCollection<T = any>(query: Query<DocumentData> | null | undefined) {
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!query) {
      setData(null);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(query, (snapshot: QuerySnapshot<DocumentData>) => {
      // PARCHE FIRESTORE OBLIGATORIO: snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      const result = snapshot.docs.map((doc) => {
        const docData = doc.data() as T;
        return {
          id: String(doc.id),
          ...docData,
        } as WithId<T>;
      });

      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore UseCollection Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading };
}
