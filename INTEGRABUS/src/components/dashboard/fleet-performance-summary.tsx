'use client';
import { useMemo } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { getVehicleDisplayName } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface FleetPerformanceSummaryProps {
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
}

const getPerformanceColor = (performance: number) => {
    if (performance < 2.5) return 'bg-red-500';
    if (performance < 3.5) return 'bg-yellow-500';
    return 'bg-green-500';
};

export function FleetPerformanceSummary({ vehicles, fuelLogs }: FleetPerformanceSummaryProps) {
  const performanceData = useMemo(() => {
    const data: { [vehicleId: string]: { totalKm: number; totalLiters: number } } = {};

    fuelLogs.forEach(log => {
      if (log.vehicleId && log.kmPerLiter && log.kmPerLiter > 1 && log.kmPerLiter < 10) {
        if (!data[log.vehicleId]) {
          data[log.vehicleId] = { totalKm: 0, totalLiters: 0 };
        }
        data[log.vehicleId].totalKm += log.kilometersTraveled || 0;
        data[log.vehicleId].totalLiters += log.liters;
      }
    });

    return vehicles
      .map(vehicle => {
        const vehicleData = data[vehicle.id];
        if (vehicleData && vehicleData.totalLiters > 0) {
          const avgPerformance = vehicleData.totalKm / vehicleData.totalLiters;
          return {
            id: vehicle.id,
            name: getVehicleDisplayName(vehicle),
            busNumber: vehicle.busNumber,
            performance: avgPerformance,
          };
        }
        return {
          id: vehicle.id,
          name: getVehicleDisplayName(vehicle),
          busNumber: vehicle.busNumber,
          performance: 0,
        };
      });
  }, [vehicles, fuelLogs]);

  return (
    <Card className="bg-slate-800/50 border-slate-700 text-white mb-6">
        <CardHeader className='pb-4'>
            <CardTitle className='text-base text-slate-300'>Resumen de Rendimiento de Flota (km/L)</CardTitle>
        </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {performanceData.map(v => (
            <div key={v.id} className="grid grid-cols-3 items-center gap-4 text-sm">
                <span className="col-span-1 truncate font-medium">{v.name}</span>
                <div className="col-span-2 flex items-center gap-2">
                    <Progress value={v.performance * 10} indicatorClassName={getPerformanceColor(v.performance)} className="h-2" />
                    <span className="w-16 text-right font-semibold">{v.performance.toFixed(2)} km/L</span>
                </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
