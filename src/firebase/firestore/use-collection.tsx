'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';

/**
 * 🔒 HOOK BLINDADO V50.0
 * Elimina accesos a propiedades internas que causan error indexOf en producción.
 */
export function useCollection<T = any>(query: Query<DocumentData> | null | undefined) {
  const [data, setData] = useState<(T & { id: string })[] | null>(null);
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
          id: String(doc.id), // Forzado a String para evitar indexOf
        } as T & { id: string };
      });

      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore Fail:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading };
}
