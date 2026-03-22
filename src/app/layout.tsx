import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import React, { type ReactNode } from 'react';
import { Providers } from '@/components/layout/providers';
import { LayoutClient } from '@/components/layout/layout-client';

/**
 * RECONSTRUCCIÓN DE LAYOUT (SERVER COMPONENT)
 * Se elimina 'use client' del layout raíz para prevenir ChunkLoadError
 * y mejorar el rendimiento de carga inicial de Next.js.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="bg-background text-foreground overflow-x-hidden">
        <Providers>
          <LayoutClient>{children}</LayoutClient>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
