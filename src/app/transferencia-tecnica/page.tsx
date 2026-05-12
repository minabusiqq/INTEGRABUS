'use client';

import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft, Download, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function TransferenciaTecnicaPage() {
  const router = useRouter();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white p-8 md:p-16">
      {/* Barra de Herramientas - Oculta al imprimir */}
      <div className="max-w-4xl mx-auto mb-8 flex justify-between items-center hide-on-print border-b pb-4">
        <Button variant="ghost" onClick={() => router.back()} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Volver al Sistema
        </Button>
        <div className="flex gap-2">
          <Button onClick={handlePrint} className="bg-primary text-white flex items-center gap-2">
            <Printer className="h-4 w-4" /> Imprimir o Guardar PDF
          </Button>
        </div>
      </div>

      {/* Contenido del Informe */}
      <article className="max-w-4xl mx-auto text-slate-900 font-serif leading-relaxed">
        <header className="border-b-4 border-primary pb-6 mb-8">
          <h1 className="text-4xl font-bold uppercase tracking-tight text-primary mb-2">
            Informe de Transferencia Técnica - IntegraBus
          </h1>
          <div className="grid grid-cols-2 gap-4 text-sm font-sans uppercase font-bold text-slate-600">
            <p>PROYECTO: <span className="text-slate-900">IntegraBus - Gestión Integral de Flotas</span></p>
            <p className="text-right">FECHA: <span className="text-slate-900">Mayo 2025</span></p>
            <p>AUTOR: <span className="text-slate-900">Oliver Rojas Areyuna - Ingeniero en Informática</span></p>
            <p className="text-right">VERSIÓN: <span className="text-slate-900">2.0.6 (Producción)</span></p>
          </div>
        </header>

        <section className="space-y-8 font-sans">
          <div>
            <h2 className="text-xl font-black uppercase border-b-2 border-slate-200 mb-4 text-primary">1. Resumen Ejecutivo</h2>
            <p className="text-justify">
              IntegraBus es una plataforma de software de grado industrial diseñada para el control crítico de flotas de transporte y cumplimiento de seguridad. 
              El sistema centraliza la gestión de activos, expedientes digitales, auditoría de combustible y monitoreo de seguridad en una arquitectura de nube híbrida.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-black uppercase border-b-2 border-slate-200 mb-4 text-primary">2. Arquitectura y Construcción</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-slate-800">2.1 Metodología de Construcción</h3>
                <p className="text-justify italic text-sm text-slate-600 mb-2">Construido bajo principios de Clean Architecture y Atomic Design.</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Frontend Reactive Core:</strong> Basado en Next.js 14.2 utilizando App Router. Se implementó renderizado dinámico para garantizar datos en tiempo real.</li>
                  <li><strong>Blindaje de Datos (Data Hardening):</strong> Capa intermedia de comunicación (firestoreSafe.ts) que intercepta peticiones para garantizar integridad de tipos e IDs.</li>
                  <li><strong>Arquitectura Desacoplada:</strong> Módulo de Checklist público con Zero-Latency y módulos administrativos protegidos por Firebase Auth.</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-black uppercase border-b-2 border-slate-200 mb-4 text-primary">3. Stack Tecnológico</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Framework:</strong> Next.js 14+ (React 18).</li>
              <li><strong>Lenguaje:</strong> TypeScript (Tipado estricto).</li>
              <li><strong>Backend:</strong> Firebase (Firestore, Auth, Storage, App Hosting).</li>
              <li><strong>UI/UX:</strong> Tailwind CSS + ShadCN UI (Componentes Radix).</li>
              <li><strong>Librerías Críticas:</strong> Recharts (Analítica), XLSX (Procesamiento Pheobus), JSZip (Compresión de expedientes).</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-black uppercase border-b-2 border-slate-200 mb-4 text-primary">4. Credenciales e Infraestructura</h2>
            <p className="mb-4">El sistema reside íntegramente en Google Cloud Platform.</p>
            <div className="bg-slate-50 p-4 rounded border font-mono text-xs space-y-1">
              <p>Project ID: studio-3475394313-e6353</p>
              <p>Storage Bucket: studio-3475394313-e6353.firebasestorage.app</p>
              <p>Console: https://console.firebase.google.com/</p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-black uppercase border-b-2 border-slate-200 mb-4 text-primary">5. Perfil Requerido para Continuidad</h2>
            <p className="mb-2">El ingeniero a cargo debe dominar:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>React Hooks avanzados (useMemo, useCallback para suscripciones).</li>
              <li>Modelado NoSQL escalable y denormalización en Firestore.</li>
              <li>Firebase SDK v10+ (Reglas de seguridad y Storage).</li>
              <li>Next.js App Router y Server Actions.</li>
            </ul>
          </div>
        </section>

        <footer className="mt-16 pt-8 border-t border-slate-200 text-center text-[10px] uppercase font-bold text-slate-400 tracking-[0.3em]">
          Documento de Propiedad Intelectual - Creado por Oliver Rojas Areyuna
        </footer>
      </article>

      <style jsx global>{`
        @media print {
          .hide-on-print { display: none !important; }
          body { background: white !important; }
          .min-h-screen { min-height: auto !important; padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}
