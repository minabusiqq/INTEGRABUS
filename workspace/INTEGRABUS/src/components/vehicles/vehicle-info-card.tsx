'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getVehicleDisplayName } from "@/lib/utils";
import type { Vehicle, TireMeasurement, MaintenanceLog } from "@/lib/types";
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';
import Link from 'next/link';
import { format } from "date-fns";
import { es } from "date-fns/locale";

const getTireStatus = (lastTireMeasurement?: TireMeasurement | null): { status: string; badgeClass: string } => {
    if (!lastTireMeasurement) {
        return { status: 'Sin Datos', badgeClass: 'bg-gray-500' };
    }
    const worstGroove = Math.min(lastTireMeasurement.groove1, lastTireMeasurement.groove2, lastTireMeasurement.groove3);
    if (worstGroove <= 6.9) return { status: 'Crítico', badgeClass: 'bg-red-500 animate-pulse' };
    if (worstGroove <= 8.9) return { status: 'Alerta', badgeClass: 'bg-yellow-500' };
    return { status: 'Óptimo', badgeClass: 'bg-green-500' };
};

interface VehicleInfoCardProps {
  vehicle: Vehicle;
  lastTireMeasurement?: TireMeasurement | null;
  lastMaintenance?: MaintenanceLog | null;
}

export function VehicleInfoCard({ vehicle, lastTireMeasurement, lastMaintenance }: VehicleInfoCardProps) {
    const tireInfo = getTireStatus(lastTireMeasurement);

  return (
    <Card className="bg-slate-800/50 border-slate-700 text-white rounded-lg p-4 lg:col-span-1 flex flex-col justify-between h-full">
      <CardHeader className="p-0 mb-4">
        <CardTitle className="text-base font-medium text-slate-300">Vehículo Seleccionado</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex flex-col items-center text-center">
        <a href={vehicle.photoUrl || PLACEHOLDER_VEHICLE_IMAGE} target="_blank" rel="noopener noreferrer">
             <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-600 mb-3 bg-slate-700 flex items-center justify-center">
                <img
                    src={vehicle.photoUrl || PLACEHOLDER_VEHICLE_IMAGE}
                    alt={getVehicleDisplayName(vehicle)}
                    className="w-full h-full object-contain transition-transform hover:scale-110"
                />
            </div>
        </a>
        <h3 className="text-lg font-bold">{getVehicleDisplayName(vehicle)}</h3>
        <p className="text-xs text-slate-400">{vehicle.licensePlate}</p>
        <div className="mt-3 flex flex-col items-center gap-1">
            <p className="text-xs text-slate-400">Estado de Neumáticos</p>
            <Badge className={tireInfo.badgeClass}>{tireInfo.status}</Badge>
        </div>
         <div className="mt-3 text-xs text-slate-400 border-t border-slate-700 pt-2 w-full">
            <p className="font-semibold">Último Mantenimiento:</p>
            <p>{lastMaintenance ? `${lastMaintenance.maintenanceType} - ${format(lastMaintenance.startDate.toDate(), "dd MMM, yyyy", { locale: es })}` : 'Sin registros'}</p>
            <Link href="/maintenance" className="text-primary hover:underline text-xs">Ver historial</Link>
        </div>
      </CardContent>
    </Card>
  );
}
