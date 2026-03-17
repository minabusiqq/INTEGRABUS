'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { TireMeasurement, Vehicle } from '@/lib/types';
import { format, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { useMemo, useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend, CartesianGrid } from 'recharts';
import { getVehicleDisplayName } from '@/lib/utils';

interface TireMonthlyAverageProps {
  tireMeasurements: TireMeasurement[];
  vehicle?: Vehicle | null;
}

interface MonthlyData {
  depths: number[];
}

export function TireMonthlyAverage({ tireMeasurements, vehicle }: TireMonthlyAverageProps) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => { setIsClient(true) }, []);

  const monthlyAverage = useMemo(() => {
    if (!isClient) return [];
    
    const dataByMonth: Record<string, MonthlyData> = {};

    tireMeasurements.forEach(log => {
      if (log.measuredAt) {
        const date = log.measuredAt.toDate();
        const monthKey = format(date, 'yyyy-MM');

        if (!dataByMonth[monthKey]) {
          dataByMonth[monthKey] = { depths: [] };
        }
        
        dataByMonth[monthKey].depths.push(log.averageDepth);
      }
    });

    return Object.entries(dataByMonth)
      .map(([monthKey, data]) => {
        const monthDate = parse(monthKey, 'yyyy-MM', new Date());
        const monthName = format(monthDate, 'MMM yy', { locale: es });
        const averageDepth = data.depths.length > 0 ? data.depths.reduce((a, b) => a + b, 0) / data.depths.length : 0;
        return { monthKey, monthName, 'Profundidad Promedio': averageDepth };
      })
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));

  }, [tireMeasurements, isClient]);

  const vehicleName = vehicle ? getVehicleDisplayName(vehicle) : 'la flota';

  if (!isClient || monthlyAverage.length === 0) {
    return (
        <Card className="bg-gray-900/95 dark:bg-gray-800/95 border-gray-700 text-white">
            <CardHeader>
                <CardTitle className="text-white">Desgaste Mensual de Neumáticos</CardTitle>
                <CardDescription className="text-slate-400">No hay datos suficientes para mostrar una tendencia para {vehicleName}.</CardDescription>
            </CardHeader>
            <CardContent className='flex items-center justify-center h-64 text-muted-foreground'>
                <p>No se encontraron mediciones de neumáticos.</p>
            </CardContent>
        </Card>
    );
  }

  return (
     <Card className="bg-gray-900/95 dark:bg-gray-800/95 border-gray-700 text-white">
      <CardHeader>
        <CardTitle className="text-white">Profundidad Promedio Mensual (mm)</CardTitle>
        <CardDescription className="text-slate-400">Tendencia del desgaste de neumáticos para {vehicleName} a lo largo del tiempo.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyAverage} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                 <defs>
                    <linearGradient id="colorDesgaste" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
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
                    tickFormatter={(value) => `${value.toLocaleString('es-CL')} mm`}
                    width={80}
                    tick={{ fill: 'white' }}
                    domain={['dataMin - 1', 'dataMax + 1']}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: 'hsl(var(--background) / 0.8)',
                        borderColor: 'hsl(var(--border))',
                        color: 'hsl(var(--foreground))',
                        borderRadius: '0.5rem',
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)} mm`, "Profundidad Prom."]}
                />
                <Legend wrapperStyle={{fontSize: "12px", color: '#10b981'}}/>
                <Area type="monotone" dataKey="Profundidad Promedio" stroke="#10b981" fillOpacity={1} fill="url(#colorDesgaste)" />
            </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
