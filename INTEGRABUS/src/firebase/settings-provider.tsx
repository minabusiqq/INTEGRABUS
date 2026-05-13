'use client';
import React, { createContext, useContext, ReactNode, useCallback } from 'react';
import { useDoc } from './firestore/use-doc';
import { useFirestore, useMemoFirebase } from './provider';
import { doc } from 'firebase/firestore';
import { INTEGRABUS_LOGO_URL, MINABUS_LOGO_URL } from '@/lib/constants';
import { useUser } from './auth-provider';

interface SettingsContextState {
    integrabusLogoUrl: string;
    minabusLogoUrl: string;
    isLoading: boolean;
    settings: any;
    refetch: () => void;
}

const SettingsContext = createContext<SettingsContextState>({
    integrabusLogoUrl: INTEGRABUS_LOGO_URL,
    minabusLogoUrl: MINABUS_LOGO_URL,
    isLoading: true,
    settings: {},
    refetch: () => {},
});

export const useSettings = (): SettingsContextState => {
    return useContext(SettingsContext);
};

interface LogoSettings {
    integrabusLogoUrl?: string;
    minabusLogoUrl?: string;
}

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const [refreshKey, setRefreshKey] = React.useState(0);

    // Solo crea la referencia al documento si el usuario está autenticado
    const settingsDocRef = useMemoFirebase(
        () => (firestore && user ? doc(firestore, 'settings', 'main') : null),
        [firestore, user, refreshKey]
    );

    const { data: settings, isLoading: isSettingsLoading } = useDoc<LogoSettings>(settingsDocRef);
    
    const refetch = useCallback(() => {
        setRefreshKey(prev => prev + 1);
    }, []);

    // Si no hay usuario, no se cargan las configuraciones y se usan los valores por defecto.
    if (!user) {
        const value: SettingsContextState = {
            integrabusLogoUrl: INTEGRABUS_LOGO_URL,
            minabusLogoUrl: MINABUS_LOGO_URL,
            isLoading: isUserLoading, // isLoading es true hasta que sepamos que no hay usuario
            settings: {},
            refetch,
        };
        return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
    }
    
    // Si hay un usuario, se usan las configuraciones de Firestore
    const value: SettingsContextState = {
        integrabusLogoUrl: settings?.integrabusLogoUrl || INTEGRABUS_LOGO_URL,
        minabusLogoUrl: settings?.minabusLogoUrl || MINABUS_LOGO_URL,
        isLoading: isUserLoading || isSettingsLoading,
        settings: settings || {},
        refetch,
    };

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
