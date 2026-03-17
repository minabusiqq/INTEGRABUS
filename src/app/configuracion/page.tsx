'use client';

import { useState, useEffect } from 'react';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { LogoUploader } from '@/components/configuracion/logo-uploader';
import { INTEGRABUS_LOGO_URL, MINABUS_LOGO_URL } from '@/lib/constants';
import { useSettings } from '@/firebase/settings-provider';

interface LogoSettings {
    integrabusLogoUrl: string;
    minabusLogoUrl: string;
}

export default function ConfiguracionPage() {
  const firestore = useFirestore();
  const { settings, isLoading, refetch } = useSettings();

  useEffect(() => {
    // If there are no settings in Firestore, create the document with default values from constants.
    const initializeSettings = async () => {
        if (!isLoading && !settings.integrabusLogoUrl && firestore) {
            try {
                const defaultSettings = {
                    integrabusLogoUrl: INTEGRABUS_LOGO_URL,
                    minabusLogoUrl: MINABUS_LOGO_URL
                };
                await setDoc(doc(firestore, 'settings', 'main'), defaultSettings);
                refetch();
            } catch (e) {
                console.error("Failed to initialize settings:", e);
            }
        }
    };
    initializeSettings();
  }, [settings, isLoading, firestore, refetch]);
  
  if (isLoading) {
    return (
        <PageShell pageTitle="Configuración" description="Gestiona la configuración general de la aplicación.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        </PageShell>
    )
  }

  return (
    <PageShell
      pageTitle="Configuración de Logos"
      description="Gestiona los logos utilizados en el sistema y en los documentos impresos."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <LogoUploader 
            logoKey="integrabusLogoUrl"
            title="Logo del Sistema (Integrabus)"
            description="Este logo aparece en el inicio de sesión y la barra lateral."
            currentUrl={settings.integrabusLogoUrl}
            onUpdate={refetch}
        />
        <LogoUploader
            logoKey="minabusLogoUrl"
            title="Logo para Documentos (Minabus)"
            description="Este logo aparece en cotizaciones y otros reportes impresos."
            currentUrl={settings.minabusLogoUrl}
            onUpdate={refetch}
        />
      </div>
    </PageShell>
  );
}
