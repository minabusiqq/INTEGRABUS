'use client';

import type { Vehicle, TireMeasurement } from '@/lib/types';
import { Badge } from '../ui/badge';
import Image from 'next/image';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { getVehicleDisplayName } from '@/lib/utils';
import { CalendarDays, Gauge, Shield, FolderKanban, Car, GitBranch, Hash, Sun, Moon, X } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { DialogClose } from '../ui/dialog';

const statusColorClasses: Record<Vehicle['status'], string> = {
  Active: 'bg-green-100 text-green-800 border-green-200',
  'In Route': 'bg-blue-100 text-blue-800 border-blue-200',
  Maintenance: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Retired: 'bg-gray-100 text-gray-800 border-gray-200',
};

const englishStatusToSpanish: Record<string, string> = {
    'Active': 'Disponible',
    'In Route': 'En Ruta',
    'Maintenance': 'En Mantenimiento',
    'Retired': 'De Baja',
};

const getTireStatus = (measurements: TireMeasurement[] | null): { status: 'Óptimo' | 'Alerta' | 'Crítico' | 'EN ESPERA DE MEDICION', date: string, mileage: string, badgeClass: string } => {
    if (!measurements || measurements.length === 0) {
        return { status: 'EN ESPERA DE MEDICION', date: 'NO SE HAN REALIZADO MEDICIONES AÚN', mileage: 'N/A', badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/30 animate-pulse' };
    }
    const lastMeasurement = measurements[0];
    const worstGroove = Math.min(lastMeasurement.groove1, lastMeasurement.groove2, lastMeasurement.groove3);

    const date = lastMeasurement.measuredAt ? format(new Date(lastMeasurement.measuredAt.seconds * 1000), 'dd MMM yyyy', { locale: es }) : 'N/A';
    const mileage = lastMeasurement.vehicleMileage ? lastMeasurement.vehicleMileage.toLocaleString('es-CL') + ' km' : 'N/A';

    if (worstGroove <= 6.9) {
        return { status: 'Crítico', date, mileage, badgeClass: 'bg-red-500/20 text-red-300 border-red-400/30' };
    }
    if (worstGroove <= 8.9) {
        return { status: 'Alerta', date, mileage, badgeClass: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30' };
    }
    return { status: 'Óptimo', date, mileage, badgeClass: 'bg-green-500/20 text-green-300 border-green-400/30' };
};


const DetailItem = ({ label, value, icon: Icon, iconColorClass, textColor, subtextColor }: { label: string; value?: string | number | null | undefined, icon?: React.ElementType, iconColorClass?: string, textColor?: string, subtextColor?: string }) => (
    <div>
        <p className={cn("text-xs font-medium flex items-center gap-1.5", subtextColor, iconColorClass)}>
            {Icon && <Icon className="h-5 w-5" />} {label}
        </p>
        <p className={cn("text-sm font-semibold pl-7", textColor)}>{value || 'N/A'}</p>
    </div>
);

const DateDetailItem = ({ label, date, iconColorClass, textColor, subtextColor }: { label: string; date?: string | null | undefined | { toDate: () => Date }; iconColorClass?: string, textColor?: string, subtextColor?: string }) => {
    const toLocalDate = (dateInput?: string | null | { toDate: () => Date }): string => {
        if (!dateInput) return 'N/A';
        let d: Date;
        if (typeof dateInput === 'object' && dateInput !== null && 'toDate' in dateInput) { d = dateInput.toDate(); }
        else if (typeof dateInput === 'string' && dateInput.trim() !== '') {
             const parts = dateInput.split('T')[0].split('-');
             if (parts.length === 3) {
                d = new Date(Date.UTC(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])));
            } else { d = new Date(dateInput); }
        } else { return 'N/A'; }

        if (isNaN(d.getTime())) {
            return 'N/A';
        }
        return format(d, "dd 'de' MMMM, yyyy", { locale: es });
    };
    return <DetailItem label={label} value={toLocalDate(date)} icon={CalendarDays} iconColorClass={iconColorClass} textColor={textColor} subtextColor={subtextColor} />;
};


export function VehicleProfileDialog({ vehicle }: { vehicle: Vehicle }) {
  const firestore = useFirestore();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const imageUrl = vehicle.photoUrl || PLACEHOLDER_VEHICLE_IMAGE;
  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;

  const measurementsQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, `vehicles/${vehicle.id}/tireMeasurements`), orderBy('measuredAt', 'desc'), limit(1)) : null,
    [firestore, vehicle.id]
  );
  const { data: lastMeasurements } = useCollection<TireMeasurement>(measurementsQuery);
  const tireInfo = useMemo(() => getTireStatus(lastMeasurements), [lastMeasurements]);
  
  const dialogClasses = theme === 'dark' 
    ? 'bg-slate-900/80 backdrop-blur-sm border-slate-700' 
    : 'bg-card';
  
  const detailItemClasses = theme === 'dark'
    ? { text: 'text-white', subtext: 'text-slate-400', infoIcon: 'text-sky-400', alertIcon: 'text-amber-400' }
    : { text: 'text-card-foreground', subtext: 'text-muted-foreground', infoIcon: 'text-blue-600', alertIcon: 'text-amber-600' };


  return (
    <div className={cn("space-y-4 p-6 rounded-lg border", dialogClasses)}>
      <div className="flex justify-between items-start">
        <h2 className={cn("text-xl font-bold tracking-tight", detailItemClasses.text)}>Perfil del Vehículo</h2>
        <div className="flex items-center gap-2">
            <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} variant="ghost" size="icon" className={cn('h-8 w-8 border rounded-md', theme === 'dark' ? 'border-slate-600 hover:bg-slate-700' : 'border-gray-300 hover:bg-gray-200', detailItemClasses.text)}>
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <DialogClose asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-600">
                    <X className="h-5 w-5" />
                </Button>
            </DialogClose>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
        <div className="sm:col-span-1">
          <Image
            src={imageUrl}
            alt={`Foto de ${vehicle.busNumber}`}
            width={250}
            height={180}
            className="rounded-lg object-cover w-full aspect-[4/3]"
          />
        </div>
        <div className="sm:col-span-2 space-y-2">
          <Badge className={cn(statusColorClasses[vehicle.status], "text-xs")}>{displayStatus}</Badge>
          <h3 className={cn("text-3xl font-bold tracking-tight", detailItemClasses.text)}>{getVehicleDisplayName(vehicle)}</h3>
          <p className={detailItemClasses.subtext}>{vehicle.licensePlate} / {vehicle.make} {vehicle.model} ({vehicle.year})</p>
          <p className={cn("text-sm", detailItemClasses.subtext)}>Chasis: {vehicle.chassisNumber}</p>
        </div>
      </div>
      
      <Separator className={theme === 'dark' ? "bg-slate-700" : "bg-border"}/>

       <div className="space-y-4">
        <h3 className={cn("font-semibold text-lg", detailItemClasses.text)}>Información Principal y Vencimientos</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-2">
            <DetailItem label="Nº Motor" value={vehicle.engineNumber} icon={GitBranch} iconColorClass={detailItemClasses.infoIcon} textColor={detailItemClasses.text} subtextColor={detailItemClasses.subtext} />
            <DateDetailItem label="Próxima Rev. Técnica" date={vehicle.nextTechnicalRevisionDate} iconColorClass={detailItemClasses.infoIcon} textColor={detailItemClasses.text} subtextColor={detailItemClasses.subtext} />
            <DateDetailItem label="Próximo Seguro" date={vehicle.nextInsuranceDate} iconColorClass={detailItemClasses.infoIcon} textColor={detailItemClasses.text} subtextColor={detailItemClasses.subtext} />
            <DateDetailItem label="Próximo Permiso Circ." date={vehicle.nextCirculationPermitDate} iconColorClass={detailItemClasses.infoIcon} textColor={detailItemClasses.text} subtextColor={detailItemClasses.subtext} />
        </div>
      </div>

      <Separator className={theme === 'dark' ? "bg-slate-700" : "bg-border"}/>
      
       <div className="space-y-4">
        <h3 className={cn("font-semibold text-lg", detailItemClasses.text)}>Estado de Neumáticos</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-2">
            <DetailItem label="Kilometraje Medición" value={tireInfo.mileage} icon={Gauge} iconColorClass={detailItemClasses.alertIcon} textColor={detailItemClasses.text} subtextColor={detailItemClasses.subtext} />
            <DetailItem label="Fecha Medición" value={tireInfo.date} icon={CalendarDays} iconColorClass={detailItemClasses.alertIcon} textColor={detailItemClasses.text} subtextColor={detailItemClasses.subtext} />
            <div>
                <p className={cn("text-xs font-medium flex items-center gap-1.5", detailItemClasses.alertIcon, detailItemClasses.subtext)}>
                    <Shield className="h-5 w-5" /> Condición
                </p>
                <div className="pl-7 pt-1">
                    <Badge className={cn("text-xs", tireInfo.badgeClass)}>{tireInfo.status}</Badge>
                </div>
            </div>
        </div>
      </div>

       <div className="pt-4 flex justify-center">
            <Button asChild size="lg" className="w-full sm:w-auto bg-blue-600 text-white hover:bg-blue-700">
                <Link href={`/archivo-maestro/vehiculos/${vehicle.id}`}>
                    <FolderKanban className="mr-2 h-5 w-5" />
                    Ir al Expediente Digital Completo
                </Link>
            </Button>
      </div>
    </div>
  );
}
