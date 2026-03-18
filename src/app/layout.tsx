'use client';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import React, { type ReactNode } from 'react';
import { Providers } from '@/components/layout/providers';
import { LayoutClient } from '@/components/layout/layout-client';

/**
 * REPARACION DEFINITIVA REACT ERROR 185
 * ErrorBoundary para capturar fallos de renderizado de objetos.
 */
class ErrorBoundary extends React.Component<{children: ReactNode}, {hasError: boolean}> {
  constructor(props: {children: ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("UI RENDER ERROR:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-2xl border-t-4 border-red-600 text-center max-w-md">
            <h2 className="text-2xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Error en Interfaz</h2>
            <p className="text-slate-600 mb-6">Se ha detectado un problema en el renderizado de los datos. Por favor, recarga la página para restaurar la sesión.</p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-[#1A4A8D] text-white px-8 py-4 rounded-lg font-black uppercase tracking-widest text-xs hover:opacity-90 transition-all shadow-lg"
            >
              Reiniciar Sistema
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <ErrorBoundary>
          <Providers>
            <LayoutClient>{children}</LayoutClient>
          </Providers>
        </ErrorBoundary>
        <Toaster />
      </body>
    </html>
  );
}
