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

    // Only create the doc ref if we have a confirmed, authenticated user.
    const settingsDocRef = useMemoFirebase(
        () => (firestore && user && !isUserLoading ? doc(firestore, 'settings', 'main') : null),
        [firestore, user, isUserLoading, refreshKey]
    );

    const { data: settings, isLoading: isSettingsLoading } = useDoc<LogoSettings>(settingsDocRef);
    
    const refetch = useCallback(() => {
        setRefreshKey(prev => prev + 1);
    }, []);

    // While the user auth state is loading, we are loading.
    if (isUserLoading) {
        return (
            <SettingsContext.Provider value={{
                integrabusLogoUrl: INTEGRABUS_LOGO_URL,
                minabusLogoUrl: MINABUS_LOGO_URL,
                isLoading: true,
                settings: {},
                refetch,
            }}>
                {children}
            </SettingsContext.Provider>
        );
    }
    
    // If there is no user, use default values and stop loading.
    if (!user) {
        return (
             <SettingsContext.Provider value={{
                integrabusLogoUrl: INTEGRABUS_LOGO_URL,
                minabusLogoUrl: MINABUS_LOGO_URL,
                isLoading: false,
                settings: {},
                refetch,
            }}>
                {children}
            </SettingsContext.Provider>
        );
    }

    // If there is a user, use firestore values. Loading is true until settings are fetched.
    const value: SettingsContextState = {
        integrabusLogoUrl: settings?.integrabusLogoUrl || INTEGRABUS_LOGO_URL,
        minabusLogoUrl: settings?.minabusLogoUrl || MINABUS_LOGO_URL,
        isLoading: isSettingsLoading,
        settings: settings || {},
        refetch,
    };

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
