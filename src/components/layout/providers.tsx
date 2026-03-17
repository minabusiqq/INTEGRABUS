'use client';

import { ThemeProvider } from 'next-themes';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { SidebarProvider } from '@/components/ui/sidebar';
import { type ReactNode } from 'react';
import { AuthProvider } from '@/firebase/auth-provider';
import { SettingsProvider } from '@/firebase/settings-provider';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <FirebaseClientProvider>
        <AuthProvider>
          <SettingsProvider>
            <SidebarProvider>{children}</SidebarProvider>
          </SettingsProvider>
        </AuthProvider>
      </FirebaseClientProvider>
    </ThemeProvider>
  );
}
