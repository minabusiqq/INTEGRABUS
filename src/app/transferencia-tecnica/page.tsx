'use client';

import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft, ShieldCheck, Database, Globe, Cpu, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function TransferenciaTecnicaPage() {
  const router = useRouter();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-12">
      <div className="max-w-5xl mx-auto mb-8 flex justify-between items-center hide-on-print bg-white p-4 rounded-xl shadow-sm border">
        <Button variant="ghost" onClick={() => router.back()} className="flex items-center gap-2 font-bold text-slate-500">
          <ArrowLeft className="h-4 w-4" /> VOLVER AL SISTEMA
        </Button>
        <Button onClick={handlePrint} className="bg-primary text-white flex items-center gap-2 font-black uppercase text-xs tracking-widest px-6 h-12 shadow-lg">
          <Printer className="h-4 w-4" /> IMPRIMIR O GUARDAR PDF
        </Button>
      </div>

      <article className="max-w-5xl mx-auto bg-white shadow-2xl rounded-[40px] overflow-hidden border border-slate-200">
        <header className="bg-[#1A4A8D] p-12 text-white relative">
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4 relative z-10">
            Dossier de Transferencia Técnica
          </h1>
          <div className="flex flex-wrap gap-6 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200 relative z-10">
            <p>PROYECTO: <span className="text-white">INTEGRABUS v2.0.6</span></p>
            <p>AUTOR: <span className="text-white">OLIVER ROJAS AREYUNA</span></p>
            <p>ROL: <span className="text-white">INGENIERO EN INFORMÁTICA</span></p>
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
                  <div className="text-sm font-black uppercase">Next.js 14.2</div>
                </li>
                <li className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border">
                  <div className="font-bold text-primary text-xs w-24 shrink-0">Cloud</div>
                  <div className="text-sm font-black uppercase">Firebase (GCP)</div>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6 flex items-center gap-3">
                <Database className="h-6 w-6" /> 3. Credenciales Cloud
              </h2>
              <div className="bg-[#111827] text-cyan-400 p-6 rounded-3xl font-mono text-[11px] space-y-2">
                <p>Project ID: studio-3475394313-e6353</p>
                <p>Bucket: studio-3475394313-e6353.firebasestorage.app</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black uppercase text-primary border-b-4 border-primary/20 pb-2 mb-6 flex items-center gap-3">
               <Globe className="h-6 w-6" /> 4. Metodología de Construcción
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Implementación de arquitectura limpia (Clean Architecture) con un motor de "Data Hardening" para asegurar la integridad de la base de datos NoSQL mediante normalización forzada de tipos.
            </p>
          </section>
        </div>

        <footer className="bg-slate-50 p-12 border-t text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-2">DOCUMENTO DE PROPIEDAD INTELECTUAL</p>
            <p className="text-sm font-bold text-primary uppercase">INTEGRABUS | UN SISTEMA CREADO POR OLIVER ROJAS AREYUNA</p>
        </footer>
      </article>

      <style jsx global>{`
        @media print {
          .hide-on-print { display: none !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  );
}