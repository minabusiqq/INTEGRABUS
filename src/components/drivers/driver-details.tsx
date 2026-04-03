'use client';

import type { Driver } from '@/lib/types';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Mail,
  Fingerprint,
  Award,
  FileArchive,
  ArrowRight,
  ShieldCheck,
  Calendar,
  MapPin,
  Smartphone,
  Pencil,
  Trash2
} from 'lucide-react';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const statusColorClasses: Record<string, string> = {
  Disponible: 'bg-green-500 text-white',
  'En Ruta': 'bg-blue-600 text-white',
  'Licencia Médica': 'bg-amber-500 text-white',
  'Vacaciones': 'bg-slate-500 text-white',
};

function InfoTile({ icon: Icon, label, value, colorClass }: { icon: any, label: string, value: string, colorClass?: string }) {
  return (
    <div className="flex items-start gap-4 p-5 rounded-3xl bg-slate-50/50 border border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group">
      <div className={cn("p-3.5 rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition-transform group-hover:scale-110", colorClass)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-1.5">{label}</span>
        <span className="text-[13px] font-bold uppercase text-slate-800 leading-tight">{value || 'No Definido'}</span>
      </div>
    </div>
  );
}

export function DriverDetails({ driver, onEdit, onDelete }: { driver: any, onEdit: () => void, onDelete: () => void }) {
  return (
    <div className="space-y-8">
      {/* CABECERA CORPORATIVA */}
      <Card className="border-none shadow-2xl overflow-hidden rounded-[40px] ring-1 ring-slate-200">
        <div className="bg-primary p-12 text-primary-foreground relative overflow-hidden">
          <div className="absolute right-[-100px] top-[-100px] w-96 h-96 bg-white/10 rounded-full blur-[100px]" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="h-48 w-48 rounded-[40px] border-8 border-white/10 shadow-2xl overflow-hidden bg-slate-200">
              <img
                src={driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE}
                alt={driver.fullName}
                className="h-full w-full object-cover"
              />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
                <Badge className={cn("font-bold uppercase text-[11px] h-7 px-5 shadow-2xl border-none", statusColorClasses[driver.status] || 'bg-slate-700')}>
                  {driver.status}
                </Badge>
                <div className="h-7 px-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center">
                  <span className="text-white font-bold text-[10px] uppercase tracking-widest">EXP: {driver.id.substring(0, 8)}</span>
                </div>
              </div>
              <h2 className="text-4xl font-bold uppercase tracking-tighter leading-tight mb-4 drop-shadow-2xl">
                {driver.fullName}
              </h2>
              <div className="flex items-center justify-center md:justify-start gap-4">
                <p className="text-cyan-300 font-bold uppercase tracking-[0.2em] text-[11px]">Personal de Conducción Autorizado</p>
                <div className="h-1 w-1 rounded-full bg-white/30" />
                <p className="text-white/60 font-bold uppercase text-[11px]">MinaBus Staff</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Button onClick={onEdit} className="bg-white text-primary hover:bg-cyan-50 font-bold uppercase text-[11px] h-12 px-8 rounded-2xl shadow-xl transition-all hover:-translate-y-1">
                <Pencil className="mr-2 h-4 w-4" /> Editar Expediente
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="bg-red-600/20 hover:bg-red-600 text-white font-bold uppercase text-[11px] h-12 px-8 rounded-2xl shadow-xl border border-red-500/30">
                    <Trash2 className="mr-2 h-4 w-4" /> Eliminar Registro
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Confirmar eliminación?</AlertDialogTitle>
                    <AlertDialogDescription>Esta acción borrará permanentemente el expediente de {driver.fullName}.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={onDelete} className="bg-red-600 text-white">Eliminar Ahora</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>

        <CardContent className="p-12 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InfoTile icon={Fingerprint} label="RUT / Identidad" value={driver.rut} colorClass="text-blue-600 bg-blue-50" />
            <InfoTile icon={Smartphone} label="Teléfono" value={driver.phone} colorClass="text-green-600 bg-green-50" />
            <InfoTile icon={Mail} label="Correo" value={driver.email} colorClass="text-purple-600 bg-purple-50" />
            <InfoTile icon={Award} label="Licencia" value={driver.claseLicencia || driver.licenseNumber} colorClass="text-amber-600 bg-amber-50" />
            <InfoTile icon={MapPin} label="Domicilio" value={driver.address} colorClass="text-slate-600 bg-slate-50" />
            <InfoTile icon={Calendar} label="Nacimiento" value={driver.birthDate} colorClass="text-rose-600 bg-rose-50" />
          </div>

          <div className="mt-12 p-8 rounded-[32px] bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between group shadow-2xl relative overflow-hidden">
            <div className="absolute right-0 top-0 h-full w-32 bg-primary/20 blur-3xl" />
            <div className="flex items-center gap-6 relative z-10">
              <div className="p-4 bg-primary rounded-2xl shadow-xl shadow-primary/40">
                <ShieldCheck className="h-8 w-8 text-white" />
              </div>
              <div className="text-center md:text-left">
                <p className="text-2xl font-bold uppercase tracking-tighter">Validación de Seguridad</p>
                <p className="text-[11px] font-bold uppercase text-slate-400 tracking-widest mt-1">Este perfil cuenta con acreditación minera vigente</p>
              </div>
            </div>
            <Button asChild variant="link" className="text-primary font-bold uppercase text-[11px] tracking-widest">
              <Link href={`/archivo-maestro/conductores/${driver.id}`} className="flex items-center gap-2">
                <span>VER DOCUMENTOS DIGITALES</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}