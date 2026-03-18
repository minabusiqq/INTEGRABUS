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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('error', (event) => {
                console.error("GLOBAL ERROR CAPTURED:", event.error);
                // Si es un error de carga de chunks (común en hosting), recargamos
                if (event.message && (event.message.includes('ChunkLoadError') || event.message.includes('Loading chunk'))) {
                  window.location.reload();
                }
              });
              window.addEventListener('unhandledrejection', (event) => {
                console.error("PROMISE ERROR CAPTURED:", event.reason);
              });
            `,
          }}
        />
      </head>
      <body className="bg-background text-foreground">
        <Providers>
          <LayoutClient>{children}</LayoutClient>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
