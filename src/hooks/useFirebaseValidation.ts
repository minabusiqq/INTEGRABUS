'use client';

import { useEffect } from 'react';
import { useStorage } from '@/firebase';

export function useFirebaseValidation() {
  const storage = useStorage();
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log('🔍 VALIDANDO FIREBASE EN CLIENTE:');
      console.log('1. ¿Storage disponible?:', !!storage);
      if (storage) {
        console.log('2. ¿Storage.app existe?:', !!storage.app);
      } else {
        console.log('2. ¿Storage.app existe?:', 'No se puede comprobar (storage es null)');
      }
      
      if (!storage || !storage.app) {
        console.error('❌ FIREBASE STORAGE NO INICIALIZADO');
      }
    }
  }, [storage]);
  
  return { storageValid: !!storage?.app };
}
