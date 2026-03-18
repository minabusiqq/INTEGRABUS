'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { normalizeLicencias } from '@/lib/utils';

export type WithId<T> = T & { id: string };

/**
 * Hook de Colección Blindado.
 * Asegura la inyección del ID del documento y normaliza datos críticos.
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
      // PARCHE FIRESTORE OBLIGATORIO: Mapear id explícitamente
      const result = snapshot.docs.map((doc) => {
        const docData = doc.data() as any;
        
        // Normalización de Licencias para evitar error indexOf
        if (docData.licenses) {
          docData.licenses = normalizeLicencias(docData.licenses);
        }
        if (docData.licencias) {
          docData.licencias = normalizeLicencias(docData.licencias);
        }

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
