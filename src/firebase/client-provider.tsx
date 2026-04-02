'use client';

import React, { useMemo, useState, useEffect, type ReactNode } from 'react';
import { FirebaseProvider } from './provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

/**
 * 🔒 INICIALIZACIÓN BLINDADA V10.0
 * Forzamos la conexión a la base de datos (default) sin caché.
 * Aseguramos que el frontend Published vea lo mismo que Dev.
 */
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const services = useMemo(() => {
    if (typeof window === 'undefined') {
      return { firebaseApp: null, auth: null, firestore: null, storage: null };
    }
    
    try {
      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      // Apuntamos explícitamente a la instancia principal (default)
      const firestore = getFirestore(app);
      const auth = getAuth(app);
      const storage = getStorage(app);

      return { firebaseApp: app, auth, firestore, storage };
    } catch (error) {
      console.error("❌ ERROR CRÍTICO FIREBASE:", error);
      return { firebaseApp: null, auth: null, firestore: null, storage: null };
    }
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <FirebaseProvider
      firebaseApp={services.firebaseApp}
      auth={services.auth}
      firestore={services.firestore}
      storage={services.storage}
    >
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
}
