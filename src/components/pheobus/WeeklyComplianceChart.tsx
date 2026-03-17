'use client';
import { useMemo, useState, useEffect } from 'react';
import type { AlcoholTest, Driver } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { subDays, format, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

interface WeeklyComplianceChartProps {
  records: AlcoholTest[];
  drivers: Driver[];
}


export function WeeklyComplianceChart({ records, drivers }: WeeklyComplianceChartProps) {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(startOfDay(new Date()));
  }, []);

  const weeklyData = useMemo(() => {
    if (!today) return [];
    
    const days = Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      const testsOnThisDay = records.filter(r => {
        try {
            const recordDate = new Date(r.timestamp);
            if (isNaN(recordDate.getTime())) return false;
            return format(recordDate, 'yyyy-MM-dd') === dateStr;
        } catch {
            return false;
        }
      }).length;
      
      return {
        dateLabel: format(date, 'EEE dd', { locale: es }).replace('.', ''),
        'Tests Realizados': testsOnThisDay,
        fullDate: dateStr
      };
    }).reverse(); 
    
    return days;
  }, [records, today]);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Tests en los Últimos 7 Días</CardTitle>
        <CardDescription>Conteo de tests de alcoholemia realizados cada día.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="dateLabel"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
            />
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
               formatter={(value: number) => [`${value} tests`, "Total"]}
            />
            <Legend wrapperStyle={{fontSize: "12px"}}/>
            <Bar dataKey="Tests Realizados" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
