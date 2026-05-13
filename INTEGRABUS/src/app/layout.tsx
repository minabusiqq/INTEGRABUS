import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { type ReactNode } from 'react';
import type { Viewport } from 'next';
import { Providers } from '@/components/layout/providers';
import { LayoutClient } from '@/components/layout/layout-client';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <Providers>
          <LayoutClient>{children}</LayoutClient>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
