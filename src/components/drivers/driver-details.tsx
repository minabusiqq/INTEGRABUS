'use client';

import type { Driver } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '../ui/card';
import { Badge } from '../ui/badge';
import {
  User,
  Cake,
  Home,
  Phone,
  Mail,
  Fingerprint,
  Award,
  CalendarCheck,
  FileArchive,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';
import { Button } from '../ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const statusColorClasses: Record<string, string> = {
  Disponible: 'bg-green-500 text-white border-none',
  'En Ruta': 'bg-blue-600 text-white border-none',
  'Licencia Médica': 'bg-amber-500 text-white border-none',
  'Vacaciones': 'bg-slate-500 text-white border-none',
};

function InfoBlock({ icon: Icon, label, value, colorClass }: { icon: any, label: string, value: string, colorClass?: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
      <div className={cn("p-3 rounded-xl bg-white shadow-sm transition-transform group-hover:scale-110", colorClass)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">{label}</span>
        <span className="text-sm font-black uppercase text-slate-800 leading-tight">{value || 'No Definido'}</span>
      </div>
    </div>
  );
}

export function DriverDetails({ driver }: { driver: any }) {
  return (
    <div className="space-y-6">
      
      {/* CABECERA DE LA FICHA */}
      <Card className="border-none shadow-2xl overflow-hidden rounded-3xl">
        <div className="bg-primary p-10 text-primary-foreground relative overflow-hidden">
          {/* Decoración de fondo */}
          <div className="absolute right-[-50px] top-[-50px] w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="h-40 w-40 rounded-full border-8 border-white/10 shadow-2xl overflow-hidden bg-slate-200">
              <img
                src={driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE}
                alt={driver.fullName}
                className="h-full w-full object-cover"
              />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                <Badge className={cn("font-black uppercase text-[10px] h-6 px-4 shadow-lg", statusColorClasses[driver.status] || 'bg-slate-700')}>
                  {driver.status}
                </Badge>
                <Badge variant="outline" className="text-white border-white/20 font-black text-[10px] uppercase h-6 px-4">
                  ID: {driver.id.substring(0, 8)}
                </Badge>
              </div>
              <h2 className="text-4xl font-black uppercase tracking-tighter leading-none mb-2">{driver.fullName}</h2>
              <p className="text-blue-200 font-bold uppercase tracking-[0.2em] text-xs">Operador Profesional Autorizado</p>
            </div>

            <div className="flex flex-col gap-2">
              <Button asChild className="bg-white text-primary hover:bg-blue-50 font-black uppercase text-[10px] h-12 px-8 rounded-xl shadow-xl">
                <Link href={`/archivo-maestro/conductores/${driver.id}`}>
                  <FileArchive className="mr-2 h-4 w-4" /> Expediente Digital
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <CardContent className="p-8 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InfoBlock icon={Fingerprint} label="RUT / Identidad" value={driver.rut} colorClass="text-blue-600" />
            <InfoBlock icon={Phone} label="Teléfono de Contacto" value={driver.phone} colorClass="text-green-600" />
            <InfoBlock icon={Mail} label="Correo Electrónico" value={driver.email} colorClass="text-purple-600" />
            <InfoBlock icon={Award} label="Clase de Licencia" value={driver.licenseNumber || driver.claseLicencia} colorClass="text-amber-600" />
            <InfoBlock icon={Home} label="Dirección Particular" value={driver.address} colorClass="text-slate-600" />
            <InfoBlock icon={Cake} label="Fecha de Nacimiento" value={driver.birthDate} colorClass="text-rose-600" />
          </div>

          <div className="mt-10 p-6 rounded-3xl bg-blue-50 border-2 border-blue-100 flex items-center justify-between group cursor-default">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl shadow-sm text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-black uppercase tracking-tighter text-blue-900">Estado de Acreditación Operativa</p>
                <p className="text-[10px] font-bold uppercase text-blue-600 tracking-widest">Verificado y Sincronizado con Base de Datos</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2 text-blue-400 group-hover:text-primary transition-colors">
              <span className="text-[10px] font-black uppercase">Expediente Completo</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
