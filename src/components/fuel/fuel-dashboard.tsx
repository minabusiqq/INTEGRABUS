'use client';

import React, { useState, useMemo, useEffect } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FuelStatCard } from './fuel-stat-card';
import { Card } from '@/components/ui/card'; // IMPORTACIÓN CORREGIDA
import { format, parse, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { FuelMonthlyAverage } from './fuel-monthly-average';

interface FuelDashboardProps {
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
}

export function FuelDashboard({ vehicles, fuelLogs }: FuelDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    setSelectedMonth(format(new Date(), 'yyyy-MM'));
  }, []);

  const getSafeDate = (log: any) => {
    if (log.timestamp?.toDate) return log.timestamp.toDate();
    if (log.date) {
      const [y, m, d] = log.date.split('-').map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }
    return new Date();
  };

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    fuelLogs.forEach(log => {
      const date = getSafeDate(log);
      months.add(format(date, 'yyyy-MM'));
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

  const { busAverage, minibusAverage } = useMemo(() => {
    if (!selectedMonth) return { busAverage: 0, minibusAverage: 0 };
    
    const monthStart = startOfMonth(parse(selectedMonth, 'yyyy-MM', new Date()));
    const monthEnd = endOfMonth(monthStart);

    const logsInMonth = fuelLogs.filter(log => {
        const logDate = getSafeDate(log);
        return logDate >= monthStart && logDate <= monthEnd;
    });

    const calculateFleetAverage = (logs: FuelLog[], type: string) => {
        const fleetIds = new Set(vehicles.filter(v => v.vehicleType === type).map(v => v.id));
        const filteredLogs = logs.filter(log => fleetIds.has(log.vehicleId) && log.kmPerLiter && log.kmPerLiter > 0);
        if (filteredLogs.length === 0) return 0;
        return filteredLogs.reduce((acc, log) => acc + (log.kmPerLiter || 0), 0) / filteredLogs.length;
    };
    
    return {
        busAverage: calculateFleetAverage(logsInMonth, 'Bus'),
        minibusAverage: calculateFleetAverage(logsInMonth, 'Minibus'),
    };
  }, [selectedMonth, fuelLogs, vehicles]);

  return (
    <Card className="bg-slate-900 border-slate-700 text-white p-6 rounded-xl shadow-2xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-xl font-black uppercase tracking-tight">MiniDashboard de Combustible</h2>
        <div className="w-full sm:w-auto max-w-xs">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="bg-slate-800 border-slate-600 text-white font-bold h-10">
              <SelectValue placeholder="Mes..." />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-600 text-white">
              {availableMonths.map(m => (
                <SelectItem key={m.value} value={m.value} className="focus:bg-slate-700">{m.label.toUpperCase()}</SelectItem>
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