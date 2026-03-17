'use client';
import { useState, useMemo, useEffect } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FuelStatCard } from './fuel-stat-card';
import { Card } from '../ui/card';
import { format, parse, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { useUser } from '@/firebase';
import { FuelMonthlyAverage } from '../fuel/fuel-monthly-average';

interface FuelDashboardProps {
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
}

export function FuelDashboard({ vehicles, fuelLogs }: FuelDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    setSelectedMonth(format(new Date(), 'yyyy-MM'));
  }, []);

  const { user } = useUser();

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    fuelLogs.forEach(log => {
      if (log.timestamp?.toDate) {
        months.add(format(log.timestamp.toDate(), 'yyyy-MM'));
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
  }, [fuelLogs]);


  useEffect(() => {
    if (availableMonths.length > 0 && !availableMonths.some(m => m.value === selectedMonth)) {
        if(selectedMonth === '') { // only set if it hasn't been set by the other effect
             setSelectedMonth(availableMonths[0].value);
        }
    }
  }, [availableMonths, selectedMonth]);

  const { busAverage, minibusAverage } = useMemo(() => {
    if (!selectedMonth) {
        return { busAverage: 0, minibusAverage: 0 };
    }
    
    const monthStart = startOfMonth(parse(selectedMonth, 'yyyy-MM', new Date()));
    const monthEnd = endOfMonth(monthStart);

    const logsInMonth = fuelLogs.filter(log => {
        if (!log.timestamp?.toDate) return false;
        const logDate = log.timestamp.toDate();
        return logDate >= monthStart && logDate <= monthEnd;
    });

    const buses = vehicles.filter(v => v.vehicleType === 'Bus');
    const minibuses = vehicles.filter(v => v.vehicleType === 'Minibus');
    
    const busIds = new Set(buses.map(v => v.id));
    const minibusIds = new Set(minibuses.map(v => v.id));

    const busLogsInMonth = logsInMonth.filter(log => busIds.has(log.vehicleId));
    const minibusLogsInMonth = logsInMonth.filter(log => minibusIds.has(log.vehicleId));

    const calculateFleetAverage = (logs: FuelLog[]) => {
        if (logs.length === 0) return 0;
        
        const validLogs = logs.filter(log => log.kmPerLiter && log.kmPerLiter > 1 && log.kmPerLiter < 10);
        if (validLogs.length === 0) return 0;

        const totalPerformance = validLogs.reduce((acc, log) => acc + (log.kmPerLiter || 0), 0);
        return totalPerformance / validLogs.length;
    };
    
    return {
        busAverage: calculateFleetAverage(busLogsInMonth),
        minibusAverage: calculateFleetAverage(minibusLogsInMonth),
    };

  }, [selectedMonth, fuelLogs, vehicles]);

  return (
    <Card className="bg-gray-900/95 dark:bg-gray-800/95 border-gray-700 text-white p-6 rounded-xl shadow-2xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-xl font-bold text-white">MiniDashboard de Combustible</h2>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FuelStatCard title="Rendimiento Promedio Buses" value={busAverage.toFixed(2)} unit="km/L" color="blue" />
            <FuelStatCard title="Rendimiento Promedio Minibuses" value={minibusAverage.toFixed(2)} unit="km/L" color="yellow" />
        </div>
        
        <FuelMonthlyAverage fuelLogs={fuelLogs} />

      </div>
    </Card>
  );
}
