'use client';
import { useState, useMemo, useEffect } from 'react';
import type { Vehicle, TireMeasurement, VehicleType } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TireStatCard } from './tire-stat-card';
import { Card } from '../ui/card';
import { format, parse, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { useUser } from '@/firebase';
import { TireMonthlyAverage } from '../tires/tire-monthly-average';

interface TireDashboardProps {
  vehicles: Vehicle[];
  tireMeasurements: TireMeasurement[];
}

export function TireDashboard({ vehicles, tireMeasurements }: TireDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => format(new Date(), 'yyyy-MM'));

  const { user } = useUser();

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    tireMeasurements.forEach(measurement => {
      if (measurement.measuredAt?.toDate) {
        months.add(format(measurement.measuredAt.toDate(), 'yyyy-MM'));
      }
    });
    const sortedMonths = Array.from(months).sort().reverse();
    
    return sortedMonths.map(monthStr => {
      const date = parse(monthStr, 'yyyy-MM', new Date());
      return {
        value: monthStr,
        label: format(date, 'MMMM yyyy', { locale: es }),
      };
    });
  }, [tireMeasurements]);

  useEffect(() => {
    if (availableMonths.length > 0 && !availableMonths.some(m => m.value === selectedMonth)) {
      setSelectedMonth(availableMonths[0].value);
    }
  }, [availableMonths, selectedMonth]);

  const { busAverageDepth, minibusAverageDepth } = useMemo(() => {
    if (!selectedMonth) {
        return { busAverageDepth: 0, minibusAverageDepth: 0 };
    }
    
    const monthStart = startOfMonth(parse(selectedMonth, 'yyyy-MM', new Date()));
    const monthEnd = endOfMonth(monthStart);

    const measurementsInMonth = tireMeasurements.filter(m => {
        if (!m.measuredAt?.toDate) return false;
        const measurementDate = m.measuredAt.toDate();
        return measurementDate >= monthStart && measurementDate <= monthEnd;
    });

    const buses = vehicles.filter(v => v.vehicleType === 'Bus');
    const minibuses = vehicles.filter(v => v.vehicleType === 'Minibus');
    
    const busIds = new Set(buses.map(v => v.id));
    const minibusIds = new Set(minibuses.map(v => v.id));

    const busMeasurementsInMonth = measurementsInMonth.filter(m => busIds.has(m.vehicleId));
    const minibusMeasurementsInMonth = measurementsInMonth.filter(m => minibusIds.has(m.vehicleId));

    const calculateAverageDepth = (measurements: TireMeasurement[]) => {
        if (measurements.length === 0) return 0;
        const totalDepth = measurements.reduce((acc, m) => acc + m.averageDepth, 0);
        return totalDepth / measurements.length;
    };
    
    return {
        busAverageDepth: calculateAverageDepth(busMeasurementsInMonth),
        minibusAverageDepth: calculateAverageDepth(minibusMeasurementsInMonth),
    };

  }, [selectedMonth, tireMeasurements, vehicles]);

   const { busWearRate, minibusWearRate } = useMemo(() => {
    const measurementsByTire: Record<string, TireMeasurement[]> = {};
    tireMeasurements.forEach(m => {
        const key = `${m.vehicleId}-${m.tirePositionId}`;
        if (!measurementsByTire[key]) {
            measurementsByTire[key] = [];
        }
        measurementsByTire[key].push(m);
    });

    const wearRates: { vehicleType: VehicleType, rate: number }[] = [];
    Object.values(measurementsByTire).forEach(tireHistory => {
        tireHistory.sort((a, b) => a.vehicleMileage - b.vehicleMileage);

        for (let i = 1; i < tireHistory.length; i++) {
            const prev = tireHistory[i-1];
            const curr = tireHistory[i];

            const deltaKm = curr.vehicleMileage - prev.vehicleMileage;
            const deltaMm = prev.averageDepth - curr.averageDepth;

            if (deltaKm > 0 && deltaMm > 0) {
                const rate = deltaKm / deltaMm;
                const vehicle = vehicles.find(v => v.id === curr.vehicleId);
                if (vehicle) {
                    wearRates.push({ vehicleType: vehicle.vehicleType, rate });
                }
            }
        }
    });

    const busRates = wearRates.filter(r => r.vehicleType === 'Bus').map(r => r.rate);
    const minibusRates = wearRates.filter(r => r.vehicleType === 'Minibus').map(r => r.rate);

    const busAverage = busRates.length > 0 ? busRates.reduce((a, b) => a + b, 0) / busRates.length : 0;
    const minibusAverage = minibusRates.length > 0 ? minibusRates.reduce((a, b) => a + b, 0) / minibusRates.length : 0;
    
    return { busWearRate: busAverage, minibusWearRate: minibusAverage };
  }, [tireMeasurements, vehicles]);


  return (
    <Card className="bg-gray-900/95 dark:bg-gray-800/95 border-gray-700 text-white p-6 rounded-xl shadow-2xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-xl font-bold text-white">Dashboard de Desgaste de Neumáticos</h2>
        <div className="w-full sm:w-auto max-w-xs">
          <Select value={selectedMonth} onValueChange={setSelectedMonth} disabled={availableMonths.length === 0}>
            <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
              <SelectValue placeholder="Seleccionar Mes..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600 text-white">
              {availableMonths.map(m => (
                <SelectItem key={m.value} value={m.value} className="focus:bg-gray-700">
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <TireStatCard title="Profundidad Promedio Buses" value={busAverageDepth.toFixed(2)} unit="mm" color="green" />
            <TireStatCard 
                title="Tasa de Desgaste (Buses)" 
                value={busWearRate.toFixed(0)} 
                unit="km/mm" 
                color="green"
                description="Km recorridos por cada 1 mm de desgaste."
            />
            <TireStatCard title="Profundidad Promedio Minibuses" value={minibusAverageDepth.toFixed(2)} unit="mm" color="purple" />
            <TireStatCard 
                title="Tasa de Desgaste (Minibuses)" 
                value={minibusWearRate.toFixed(0)} 
                unit="km/mm" 
                color="purple"
                description="Km recorridos por cada 1 mm de desgaste."
            />
        </div>
        
        <TireMonthlyAverage tireMeasurements={tireMeasurements} />
      </div>
    </Card>
  );
}
