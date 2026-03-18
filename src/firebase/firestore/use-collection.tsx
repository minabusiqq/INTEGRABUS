'use client';

import { useEffect, useState } from "react";
import { onSnapshot, Query, DocumentData, QuerySnapshot } from "firebase/firestore";

/**
 * Hook useCollection corregido para incluir siempre el ID del documento.
 * REGLA OBLIGATORIA: id: doc.id
 */
export function useCollection<T = any>(query: Query<DocumentData> | null | undefined) {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!query) {
      setData([]);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(query, (snapshot: QuerySnapshot<DocumentData>) => {
      const result = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("useCollection error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading };
}
