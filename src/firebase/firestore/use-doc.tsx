'use client';

import { useEffect, useState } from "react";
import { onSnapshot, DocumentReference, DocumentData, DocumentSnapshot } from "firebase/firestore";

/**
 * Hook useDoc corregido para incluir siempre el ID del documento.
 * REGLA OBLIGATORIA: id: snapshot.id
 */
export function useDoc<T = any>(docRef: DocumentReference<DocumentData> | null | undefined) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!docRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(docRef, (snapshot: DocumentSnapshot<DocumentData>) => {
      if (snapshot.exists()) {
        setData({
          id: snapshot.id,
          ...snapshot.data()
        });
      } else {
        setData(null);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("useDoc error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [docRef]);

  return { data, isLoading };
}
