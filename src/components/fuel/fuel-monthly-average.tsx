'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { format, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import type { FuelLog, Vehicle } from '@/lib/types';
import { getVehicleDisplayName } from '@/lib/utils';

export function FuelMonthlyAverage({ fuelLogs, vehicle }: { fuelLogs: FuelLog[], vehicle?: Vehicle | null }) {
  const monthlyConsumption = useMemo(() => {
    const dataByMonth: Record<string, { totalLiters: number }> = {};

    fuelLogs.forEach(log => {
      const logDate = log.timestamp?.toDate ? log.timestamp.toDate() : (log.date ? new Date(log.date + 'T12:00:00') : new Date());
      const monthKey = format(logDate, 'yyyy-MM');
      if (!dataByMonth[monthKey]) dataByMonth[monthKey] = { totalLiters: 0 };
      dataByMonth[monthKey].totalLiters += (Number(log.liters) || 0);
    });

    return Object.entries(dataByMonth)
      .map(([monthKey, data]) => ({
        monthKey,
        monthName: format(parse(monthKey, 'yyyy-MM', new Date()), 'MMM yy', { locale: es }),
        litros: data.totalLiters
      }))
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [fuelLogs]);

  const vehicleName = vehicle ? getVehicleDisplayName(vehicle) : 'la flota';

  return (
     <Card className="bg-slate-900 border-slate-700 text-white shadow-2xl">
      <CardHeader>
        <CardTitle className="text-white uppercase font-black text-sm">Consumo Mensual (Litros)</CardTitle>
        <CardDescription className="text-slate-400">Tendencia para {vehicleName}.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyConsumption}>
                <defs>
                    <linearGradient id="colorL" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={10} tick={{fill: 'white'}} />
                <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `${v}L`} tick={{fill: 'white'}} />
                <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px'}} />
                <Area type="monotone" dataKey="litros" stroke="#3b82f6" fill="url(#colorL)" />
            </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}