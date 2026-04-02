'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';

/**
 * 🔒 HOOK DE COLECCIÓN BLINDADO V100.0
 * Elimina cualquier acceso a propiedades internas (_query) que causan error indexOf.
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

    setIsLoading(true);

    const unsubscribe = onSnapshot(query, (snapshot: QuerySnapshot<DocumentData>) => {
      const result = snapshot.docs.map((doc) => ({
        ...(doc.data() as T),
        id: String(doc.id), 
      }));

      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("❌ ERROR FIRESTORE COLLECTION:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading };
}
