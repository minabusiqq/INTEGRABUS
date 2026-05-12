'use client';

import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft, Download, FileText, ShieldCheck, Database, Globe, Cpu } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function TransferenciaTecnicaPage() {
  const router = useRouter();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-12">
      {/* Barra de Herramientas - Oculta al imprimir */}
      <div className="max-w-5xl mx-auto mb-8 flex justify-between items-center hide-on-print bg-white p-4 rounded-xl shadow-sm border">
        <Button variant="ghost" onClick={() => router.back()} className="flex items-center gap-2 font-bold text-slate-500">
          <ArrowLeft className="h-4 w-4" /> VOLVER AL SISTEMA
        </Button>
        <div className="flex gap-2">
          <Button onClick={handlePrint} className="bg-primary text-white flex items-center gap-2 font-black uppercase text-xs tracking-widest px-6 h-12 shadow-lg">
            <Printer className="h-4 w-4" /> IMPRIMIR O GUARDAR PDF
          </Button>
        </div>
      </div>

      {/* Contenido del Informe */}
      <article className="max-w-5xl mx-auto bg-white shadow-2xl rounded-[40px] overflow-hidden border border-slate-200">
        <header className="bg-primary p-12 text-white relative overflow-hidden">
          <div className="absolute right-[-50px] top-[-50px] w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4 relative z-10">
            Dossier de Transferencia Técnica
          </h1>
          <div className="flex flex-wrap gap-6 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200 relative z-10">
            <p>PROYECTO: <span className="text-white">INTEGRABUS v2.0.6</span></p>
            <p>AUTOR: <span className="text-white">OLIVER ROJAS AREYUNA</span></p>
            <p>ROL: <span className="text-white">INGENIERO CIVIL EN INFORMÁTICA</span></p>
            <p>FECHA: <span className="text-white">MAYO 2025</span></p>
          </div>
        </header>

        <div className="p-12 space-y-12 text-slate-800">
          <section>
            <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6 flex items-center gap-3">
               <ShieldCheck className="h-6 w-6" /> 1. Resumen Ejecutivo
            </h2>
            <p className="text-lg leading-relaxed text-justify font-medium text-slate-600">
              IntegraBus es una plataforma de software de grado industrial diseñada para el control crítico de flotas de transporte y cumplimiento de seguridad. 
              El sistema centraliza la gestión de activos, expedientes digitales, auditoría de combustible y monitoreo de seguridad en una arquitectura de nube híbrida de alta disponibilidad.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6 flex items-center gap-3">
                <Cpu className="h-6 w-6" /> 2. Stack Tecnológico
              </h2>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border">
                  <div className="font-bold text-primary text-xs w-24 shrink-0">Framework</div>
                  <div className="text-sm font-black uppercase">Next.js 14.2 (App Router)</div>
                </li>
                <li className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border">
                  <div className="font-bold text-primary text-xs w-24 shrink-0">Lenguaje</div>
                  <div className="text-sm font-black uppercase">TypeScript (Tipado Estricto)</div>
                </li>
                <li className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border">
                  <div className="font-bold text-primary text-xs w-24 shrink-0">Cloud BaaS</div>
                  <div className="text-sm font-black uppercase">Firebase (Auth, Firestore, Storage)</div>
                </li>
                <li className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border">
                  <div className="font-bold text-primary text-xs w-24 shrink-0">UI System</div>
                  <div className="text-sm font-black uppercase">Tailwind CSS + ShadCN UI</div>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6 flex items-center gap-3">
                <Database className="h-6 w-6" /> 3. Infraestructura Cloud
              </h2>
              <div className="bg-[#111827] text-cyan-400 p-6 rounded-3xl font-mono text-[11px] space-y-3 shadow-xl">
                <p><span className="text-slate-500">// Google Cloud Platform Config</span></p>
                <p>Project ID: <span className="text-white">studio-3475394313-e6353</span></p>
                <p>Storage: <span className="text-white">studio-3475394313-e6353.firebasestorage.app</span></p>
                <p>Region: <span className="text-white">us-central1</span></p>
                <p>Status: <span className="text-green-400">PRODUCTION_READY</span></p>
              </div>
              <p className="mt-4 text-xs italic text-slate-500">El sistema utiliza Firebase App Hosting para el despliegue continuo de los recursos de Frontend y Backend.</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6 flex items-center gap-3">
               <Globe className="h-6 w-6" /> 4. Arquitectura de Blindaje de Datos
            </h2>
            <div className="bg-slate-50 p-8 rounded-[32px] border-2 border-dashed border-slate-200">
               <h3 className="font-black uppercase text-sm mb-4 text-slate-700">Metodología "Data Hardening"</h3>
               <p className="text-sm leading-relaxed text-slate-600 mb-6">
                 Para garantizar la integridad en entornos NoSQL, se implementó una capa de persistencia blindada (<code>src/lib/firestoreSafe.ts</code>). Esta capa intercepta todas las escrituras para:
               </p>
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border font-bold text-[11px] text-center">NORMALIZACIÓN DE IDS (STRING CASTING)</div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border font-bold text-[11px] text-center">PURIFICACIÓN DE OBJETOS (XSS PROTECTION)</div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border font-bold text-[11px] text-center">SINCRONIZACIÓN ATÓMICA DE TIMESTAMPS</div>
               </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6">5. Perfil de Continuidad</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 uppercase text-xs">Conocimientos Críticos</h3>
                <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                  <li>React 18+ (Hooks: useMemo, useCallback, useForm).</li>
                  <li>Arquitectura de Next.js App Router.</li>
                  <li>Firebase SDK v10+ (Security Rules, Storage logic).</li>
                  <li>Modelado de datos denormalizados en Firestore.</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 uppercase text-xs">Librerías de Terceros</h3>
                <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                  <li><strong>Recharts:</strong> Motor de analítica visual.</li>
                  <li><strong>XLSX:</strong> Procesamiento de datos Pheobus.</li>
                  <li><strong>JSZip:</strong> Generación de expedientes comprimidos.</li>
                  <li><strong>Framer Motion:</strong> Core de animaciones.</li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <footer className="bg-slate-50 p-12 border-t text-center">
          <div className="flex flex-col items-center gap-4">
            <FileText className="h-10 w-10 text-slate-300" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
              DOCUMENTO DE PROPIEDAD INTELECTUAL Y TRANSFERENCIA DE CARGO
            </p>
            <p className="text-sm font-bold text-primary uppercase">INTEGRABUS | UN SISTEMA CREADO POR OLIVER ROJAS AREYUNA</p>
          </div>
        </footer>
      </article>

      <style jsx global>{`
        @media print {
          .hide-on-print { display: none !important; }
          body { background: white !important; }
          .min-h-screen { min-height: auto !important; padding: 0 !important; }
          article { box-shadow: none !important; border: none !important; border-radius: 0 !important; }
          header { border-radius: 0 !important; }
        }
      `}</style>
    </div>
  );
}
