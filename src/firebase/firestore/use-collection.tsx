'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { safeId } from '@/lib/firestore-id';

export type WithId<T> = T & { id: string };

/**
 * Hook de Colección Blindado V5.0
 * Forzamos que cada ID de documento sea procesado por safeId() para erradicar errores indexOf.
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
      const result = snapshot.docs.map((doc) => {
        const docData = doc.data() as T;
        return {
          ...docData,
          id: safeId(doc.id),
        } as WithId<T>;
      });

      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore Collection Fatal:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading };
}
