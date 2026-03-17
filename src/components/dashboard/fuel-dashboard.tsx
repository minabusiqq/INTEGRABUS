'use client';
import { useState, useMemo, useEffect } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '../ui/card';
import { format, parse, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { FuelMonthlyAverage } from '../fuel/fuel-monthly-average';
import { FuelStatCard } from './fuel-stat-card';

export function FuelDashboard({ vehicles, fuelLogs }: { vehicles: Vehicle[], fuelLogs: FuelLog[] }) {
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    setSelectedMonth(format(new Date(), 'yyyy-MM'));
  }, []);

  const availableMonths = useMemo(() => {
    if (!fuelLogs || fuelLogs.length === 0) return [];
    const months = new Set<string>();
    fuelLogs.forEach(log => {
      let d: Date | null = null;
      if (log.timestamp?.toDate) d = log.timestamp.toDate();
      else if (log.timestamp && typeof log.timestamp === 'object' && log.timestamp.seconds) d = new Date(log.timestamp.seconds * 1000);
      else if (typeof log.timestamp === 'string') d = new Date(log.timestamp);
      
      if (d && !isNaN(d.getTime())) {
        months.add(format(d, 'yyyy-MM'));
      }
    });
    return Array.from(months).sort().reverse().map(m => ({
      value: m,
      label: format(parse(m, 'yyyy-MM', new Date()), 'MMMM yyyy', { locale: es })
    }));
  }, [fuelLogs]);

  const stats = useMemo(() => {
    if (!selectedMonth || !vehicles.length) return { bus: 0, mini: 0 };
    
    const mDate = parse(selectedMonth, 'yyyy-MM', new Date());
    const mStart = startOfMonth(mDate);
    const mEnd = endOfMonth(mStart);

    const calcAvg = (type: 'Bus' | 'Minibus') => {
      const ids = new Set(vehicles.filter(v => v.vehicleType === type).map(v => v.id));
      const filtered = fuelLogs.filter(log => {
        let d: Date | null = null;
        if (log.timestamp?.toDate) d = log.timestamp.toDate();
        else if (log.timestamp && typeof log.timestamp === 'object' && log.timestamp.seconds) d = new Date(log.timestamp.seconds * 1000);
        else if (typeof log.timestamp === 'string') d = new Date(log.timestamp);
        
        return d && d >= mStart && d <= mEnd && ids.has(log.vehicleId) && (log.kmPerLiter || 0) > 0;
      });
      
      if (!filtered.length) return 0;
      return filtered.reduce((acc, log) => acc + (log.kmPerLiter || 0), 0) / filtered.length;
    };

    return { bus: calcAvg('Bus'), mini: calcAvg('Minibus') };
  }, [selectedMonth, fuelLogs, vehicles]);

  return (
    <Card className="bg-gray-900 border-gray-700 text-white p-6 rounded-xl shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold uppercase tracking-tight">MiniDashboard Combustible</h2>
        <div className="w-48">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
              <SelectValue placeholder="Mes" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600 text-white">
              {availableMonths.map(m => <SelectItem key={m.value} value={m.value} className="focus:bg-gray-700">{m.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <FuelStatCard title="Promedio Buses" value={stats.bus.toFixed(2)} unit="km/L" color="blue" />
        <FuelStatCard title="Promedio Minibuses" value={stats.mini.toFixed(2)} unit="km/L" color="yellow" />
      </div>
      <FuelMonthlyAverage fuelLogs={fuelLogs} />
    </Card>
  );
}
