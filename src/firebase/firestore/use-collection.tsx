'use client';

import { useEffect, useState } from "react";
import { onSnapshot, Query, DocumentData, QuerySnapshot } from "firebase/firestore";
import { normalizeLicenses } from "@/lib/utils";

/**
 * Hook useCollection blindado con normalización de datos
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
      const result = snapshot.docs.map((doc) => {
        const docData = doc.data();
        // Normalización automática de licencias en la carga
        if ('licenses' in docData || 'licencias' in docData) {
          const key = 'licenses' in docData ? 'licenses' : 'licencias';
          docData[key] = normalizeLicenses(docData[key]);
        }
        return {
          id: doc.id,
          ...docData
        };
      });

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
