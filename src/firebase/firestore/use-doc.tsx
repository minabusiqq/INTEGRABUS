'use client';

import { useEffect, useState } from "react";
import { onSnapshot, DocumentReference, DocumentData, DocumentSnapshot } from "firebase/firestore";
import { normalizeLicenses } from "@/lib/utils";

/**
 * Hook useDoc blindado con normalización de datos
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
        const docData = snapshot.data();
        // Normalización automática de licencias en la carga
        if ('licenses' in docData || 'licencias' in docData) {
          const key = 'licenses' in docData ? 'licenses' : 'licencias';
          docData[key] = normalizeLicenses(docData[key]);
        }
        setData({
          id: snapshot.id,
          ...docData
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
