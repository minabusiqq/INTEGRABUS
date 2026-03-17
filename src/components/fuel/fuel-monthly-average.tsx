'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { FuelLog, Vehicle } from '@/lib/types';
import { format, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend, CartesianGrid } from 'recharts';
import { getVehicleDisplayName } from '@/lib/utils';

interface FuelMonthlyAverageProps {
  fuelLogs: FuelLog[];
  vehicle?: Vehicle | null;
}

interface MonthlyData {
  totalLiters: number;
}

export function FuelMonthlyAverage({ fuelLogs, vehicle }: FuelMonthlyAverageProps) {
  const monthlyConsumption = useMemo(() => {
    const dataByMonth: Record<string, MonthlyData> = {};

    fuelLogs.forEach(log => {
      if (log.timestamp) {
        const date = log.timestamp.toDate();
        const monthKey = format(date, 'yyyy-MM');

        if (!dataByMonth[monthKey]) {
          dataByMonth[monthKey] = { totalLiters: 0 };
        }
        
        dataByMonth[monthKey].totalLiters += log.liters;
      }
    });

    return Object.entries(dataByMonth)
      .map(([monthKey, data]) => {
        const monthDate = parse(monthKey, 'yyyy-MM', new Date());
        const monthName = format(monthDate, 'MMM yy', { locale: es });
        return { monthKey, monthName, 'Litros Consumidos': data.totalLiters };
      })
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));

  }, [fuelLogs]);

  const vehicleName = vehicle ? getVehicleDisplayName(vehicle) : 'la flota';

  if (monthlyConsumption.length === 0) {
    return (
        <Card className="bg-gray-900/95 dark:bg-gray-800/95 border-gray-700 text-white">
            <CardHeader>
                <CardTitle className="text-white">Consumo Mensual de Combustible</CardTitle>
                <CardDescription className="text-slate-400">No hay datos suficientes para mostrar una tendencia para {vehicleName}.</CardDescription>
            </CardHeader>
            <CardContent className='flex items-center justify-center h-64 text-muted-foreground'>
                <p>No se encontraron registros de combustible.</p>
            </CardContent>
        </Card>
    );
  }

  return (
     <Card className="bg-gray-900/95 dark:bg-gray-800/95 border-gray-700 text-white">
      <CardHeader>
        <CardTitle className="text-white">Consumo Mensual de Combustible (Litros)</CardTitle>
        <CardDescription className="text-slate-400">Tendencia del consumo total para {vehicleName} a lo largo del tiempo.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyConsumption} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                 <defs>
                    <linearGradient id="colorConsumo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#36a9e1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#36a9e1" stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.2)" />
                <XAxis
                    dataKey="monthName"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'white' }}
                />
                <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value.toLocaleString('es-CL')} L`}
                    width={80}
                    tick={{ fill: 'white' }}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: 'hsl(var(--background) / 0.8)',
                        borderColor: 'hsl(var(--border))',
                        color: 'hsl(var(--foreground))',
                        borderRadius: '0.5rem',
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)} Litros`, "Consumo Total"]}
                />
                <Legend wrapperStyle={{fontSize: "12px", color: '#36a9e1'}}/>
                <Area type="monotone" dataKey="Litros Consumidos" stroke="#36a9e1" fillOpacity={1} fill="url(#colorConsumo)" />
            </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
