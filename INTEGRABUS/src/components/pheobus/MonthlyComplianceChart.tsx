'use client';
import { useMemo } from 'react';
import type { AlcoholTest, Driver } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { format, parse } from 'date-fns';
import { es } from 'date-fns/locale';

interface MonthlyComplianceChartProps {
  records: AlcoholTest[];
  drivers: Driver[];
}

export function MonthlyComplianceChart({ records, drivers }: MonthlyComplianceChartProps) {
  const monthlyData = useMemo(() => {
    
    const dataByMonth: Record<string, number> = {};

    records.forEach(record => {
      try {
        const recordDate = new Date(record.timestamp);
        if (isNaN(recordDate.getTime())) return;
        const monthKey = format(recordDate, 'yyyy-MM');

        if (!dataByMonth[monthKey]) {
          dataByMonth[monthKey] = 0;
        }
        dataByMonth[monthKey]++;
      } catch {
        // Ignorar fechas inválidas
      }
    });

    return Object.entries(dataByMonth)
      .map(([monthKey, totalTests]) => {
        const monthDate = parse(monthKey, 'yyyy-MM', new Date());
        const monthName = format(monthDate, 'MMM yy', { locale: es });
        return {
          monthKey,
          monthName,
          'Total de Tests': totalTests,
        };
      })
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [records]);


  if (records.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Tendencia de Tests Mensuales</CardTitle>
                <CardDescription>No hay datos suficientes para mostrar una tendencia.</CardDescription>
            </CardHeader>
             <CardContent className='flex items-center justify-center h-64 text-muted-foreground'>
                <p>Carga un archivo de Pheobus para ver los datos.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendencia de Tests Mensuales</CardTitle>
        <CardDescription>Total de tests de alcoholemia realizados cada mes.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="monthName" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
             <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '0.5rem',
              }}
               formatter={(value: number) => [`${value} tests`, "Total Mensual"]}
            />
            <Legend wrapperStyle={{fontSize: "12px"}}/>
            <Line type="monotone" dataKey="Total de Tests" stroke="#36a9e1" strokeWidth={2} dot={{ r: 4, fill: "#36a9e1" }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
