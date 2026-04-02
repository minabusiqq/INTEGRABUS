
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
 * 🔒 INICIALIZADOR DE PRODUCCIÓN V10.0
 * Garantiza que el frontend publicado use siempre la instancia principal (default).
 * Blindaje absoluto para evitar que se conecte a bases de datos con nombre de proyecto.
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
      
      // FORZADO DE BASE DE DATOS (default)
      // Esto asegura que se use la instancia principal sin importar el nombre del proyecto.
      const firestore = getFirestore(app);
      const auth = getAuth(app);
      const storage = getStorage(app);

      return { firebaseApp: app, auth, firestore, storage };
    } catch (error) {
      console.error("❌ ERROR CRÍTICO EN CONEXIÓN FIREBASE:", error);
      return { firebaseApp: null, auth: null, firestore: null, storage: null };
    }
  }, []);

  if (!mounted) return null;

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
