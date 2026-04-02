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
 * Hook de Colección Blindado V4.0
 * Inyecta forzosamente el ID como String en la fuente para prevenir errores de SDK.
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
        // REGLA DE ORO: ID forzado a String absoluto
        return {
          ...docData,
          id: String(doc.id),
        } as WithId<T>;
      });

      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("Critical Firestore Collection Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading };
}
