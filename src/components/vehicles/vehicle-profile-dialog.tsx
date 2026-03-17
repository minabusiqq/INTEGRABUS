'use client';

import type { Vehicle, TireMeasurement } from '@/lib/types';
import { Badge } from '../ui/badge';
import Image from 'next/image';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { getVehicleDisplayName } from '@/lib/utils';
import { 
  CalendarDays, 
  Gauge, 
  Shield, 
  FolderKanban, 
  Car, 
  GitBranch, 
  Hash, 
  X, 
  FileText,
  CalendarCheck
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { DialogClose, DialogTitle, DialogDescription } from '../ui/dialog';

const statusColorClasses: Record<Vehicle['status'], string> = {
  Active: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300',
  'In Route': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300',
  Maintenance: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300',
  Retired: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300',
};

const englishStatusToSpanish: Record<string, string> = {
    'Active': 'Disponible',
    'In Route': 'En Ruta',
    'Maintenance': 'En Mantenimiento',
    'Retired': 'De Baja',
};

const toLocalDate = (dateInput?: string | null | { toDate: () => Date }): string => {
    if (!dateInput) return 'Sin fecha';
    let d: Date;
    if (typeof dateInput === 'object' && dateInput !== null && 'toDate' in dateInput) { 
        d = dateInput.toDate(); 
    } else if (typeof dateInput === 'string' && dateInput.trim() !== '') {
         const parts = dateInput.split('T')[0].split('-');
         if (parts.length === 3) {
            d = new Date(Date.UTC(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])));
        } else { d = new Date(dateInput); }
    } else { return 'Sin fecha'; }

    if (isNaN(d.getTime())) return 'Sin fecha';
    return format(d, "dd MMM yyyy", { locale: es });
};

const getTireStatus = (measurements: TireMeasurement[] | null): { status: string, date: string, mileage: string, badgeClass: string } => {
    if (!measurements || measurements.length === 0) {
        return { status: 'PENDIENTE', date: 'SIN DATOS', mileage: 'N/A', badgeClass: 'bg-amber-500/20 text-amber-600' };
    }
    const last = measurements[0];
    const avg = last.averageDepth;
    const date = format(new Date(last.measuredAt.seconds * 1000), 'dd MMM yyyy', { locale: es });
    
    if (avg <= 6.9) return { status: 'Crítico', date, mileage: `${last.vehicleMileage}km`, badgeClass: 'bg-red-600 text-white' };
    if (avg <= 8.9) return { status: 'Alerta', date, mileage: `${last.vehicleMileage}km`, badgeClass: 'bg-yellow-500 text-black' };
    return { status: 'Óptimo', date, mileage: `${last.vehicleMileage}km`, badgeClass: 'bg-green-600 text-white' };
};

const DataItem = ({ icon: Icon, label, value, colorClass }: { icon: React.ElementType, label: string, value: string, colorClass?: string }) => (
    <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border">
        <div className={cn("p-2 rounded-md bg-muted", colorClass)}>
            <Icon className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">{label}</span>
            <span className="text-xs font-bold truncate max-w-[180px]">{value}</span>
        </div>
    </div>
);

export function VehicleProfileDialog({ vehicle }: { vehicle: Vehicle }) {
  const firestore = useFirestore();
  const imageUrl = vehicle.photoUrl || PLACEHOLDER_VEHICLE_IMAGE;
  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;

  const measurementsQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, `vehicles/${vehicle.id}/tireMeasurements`), orderBy('measuredAt', 'desc'), limit(1)) : null,
    [firestore, vehicle.id]
  );
  const { data: lastMeasurements } = useCollection<TireMeasurement>(measurementsQuery);
  const tireInfo = useMemo(() => getTireStatus(lastMeasurements), [lastMeasurements]);

  return (
    <div className="bg-card text-card-foreground rounded-xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
      {/* Header Corporativo */}
      <div className="bg-primary p-6 text-primary-foreground flex justify-between items-center">
        <div className="space-y-1">
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter">
                Ficha Técnica: {getVehicleDisplayName(vehicle)}
            </DialogTitle>
            <DialogDescription className="text-primary-foreground/70 text-[10px] uppercase font-bold tracking-widest">
                Gestión Integral de Activos Críticos - MinaBus
            </DialogDescription>
        </div>
        <DialogClose asChild>
            <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-white/10">
                <X className="h-6 w-6" />
            </Button>
        </DialogClose>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Sección 1: Cabecera Visual */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden border-2 border-muted shadow-md group">
                <Image
                    src={imageUrl}
                    alt={vehicle.busNumber}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
            </div>
            <div className="md:col-span-2 space-y-4">
                <div className="flex flex-wrap gap-2">
                    <Badge className={cn("font-black uppercase text-[10px] h-6 px-3", statusColorClasses[vehicle.status])}>{displayStatus}</Badge>
                    <Badge variant="outline" className="font-black uppercase text-[10px] h-6 px-3 border-primary/20 text-primary">{vehicle.vehicleType}</Badge>
                    <Badge variant="secondary" className="font-black uppercase text-[10px] h-6 px-3">AÑO {vehicle.year}</Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Patente Activa</p>
                        <p className="text-2xl font-black tracking-tighter text-primary">{vehicle.licensePlate}</p>
                    </div>
                    <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Nº Interno</p>
                        <p className="text-2xl font-black tracking-tighter text-primary">{vehicle.busNumber}</p>
                    </div>
                </div>
            </div>
        </div>

        <Separator />

        {/* Sección 2: Especificaciones Técnicas */}
        <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-primary tracking-[0.2em] flex items-center gap-2">
                <Car className="h-4 w-4" /> Especificaciones del Vehículo
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <DataItem icon={Car} label="Marca" value={vehicle.make} colorClass="text-blue-600" />
                <DataItem icon={GitBranch} label="Modelo" value={vehicle.model} colorClass="text-blue-600" />
                <DataItem icon={Hash} label="Nº Chasis" value={vehicle.chassisNumber} colorClass="text-blue-600" />
                <DataItem icon={Hash} label="Nº Motor" value={vehicle.engineNumber} colorClass="text-blue-600" />
            </div>
        </div>

        <Separator />

        {/* Sección 3: Vencimiento de Documentos (Matching Modulo Flota) */}
        <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-primary tracking-[0.2em] flex items-center gap-2">
                <CalendarCheck className="h-4 w-4" /> Control Documental y Vencimientos
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Revisión Técnica */}
                <div className="space-y-2 bg-muted/20 p-3 rounded-xl border border-border/40">
                    <p className="text-[10px] font-black text-blue-700 uppercase mb-2">Revisión Técnica</p>
                    <DataItem icon={CalendarDays} label="Última" value={toLocalDate(vehicle.lastTechnicalRevisionDate)} />
                    <DataItem icon={CalendarDays} label="Próxima" value={toLocalDate(vehicle.nextTechnicalRevisionDate)} colorClass="text-red-600 bg-red-50" />
                </div>
                {/* SOAP */}
                <div className="space-y-2 bg-muted/20 p-3 rounded-xl border border-border/40">
                    <p className="text-[10px] font-black text-blue-700 uppercase mb-2">Seguro (SOAP)</p>
                    <DataItem icon={Shield} label="Último" value={toLocalDate(vehicle.lastInsuranceDate)} />
                    <DataItem icon={Shield} label="Próximo" value={toLocalDate(vehicle.nextInsuranceDate)} colorClass="text-red-600 bg-red-50" />
                </div>
                {/* Permiso Circulación */}
                <div className="space-y-2 bg-muted/20 p-3 rounded-xl border border-border/40">
                    <p className="text-[10px] font-black text-blue-700 uppercase mb-2">Permiso Circulación</p>
                    <DataItem icon={FileText} label="Último" value={toLocalDate(vehicle.lastCirculationPermitDate)} />
                    <DataItem icon={FileText} label="Próximo" value={toLocalDate(vehicle.nextCirculationPermitDate)} colorClass="text-red-600 bg-red-50" />
                </div>
            </div>
        </div>

        <Separator />

        {/* Sección 4: Estado Crítico Neumáticos */}
        <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-primary tracking-[0.2em] flex items-center gap-2">
                <Gauge className="h-4 w-4" /> Monitoreo de Neumáticos
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-muted/30 p-4 rounded-xl">
                <div className="flex flex-col">
                    <span className="text-[9px] font-black text-muted-foreground uppercase">Condición General</span>
                    <Badge className={cn("mt-1 font-black text-[10px] w-fit h-6", tireInfo.badgeClass)}>{tireInfo.status}</Badge>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] font-black text-muted-foreground uppercase">Fecha Medición</span>
                    <span className="text-sm font-bold text-primary mt-1">{tireInfo.date}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] font-black text-muted-foreground uppercase">Kilometraje Control</span>
                    <span className="text-sm font-bold text-primary mt-1">{tireInfo.mileage}</span>
                </div>
            </div>
        </div>
      </div>

      {/* Footer Acciones */}
      <div className="bg-muted p-6 border-t flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest h-12 shadow-lg">
                <Link href={`/archivo-maestro/vehiculos/${vehicle.id}`}>
                    <FolderKanban className="mr-2 h-5 w-5" /> EXPEDIENTE DIGITAL COMPLETO
                </Link>
            </Button>
            <DialogClose asChild>
                <Button variant="outline" size="lg" className="w-full sm:w-auto font-bold uppercase tracking-widest h-12">
                    Cerrar Ficha
                </Button>
            </DialogClose>
      </div>
    </div>
  );
}
