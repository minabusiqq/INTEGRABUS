'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { FuelLog } from '@/lib/types';
import { format, parse, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend, CartesianGrid } from 'recharts';

interface MonthlyConsumptionChartProps {
  logs: FuelLog[];
  title: string;
  dataKey: string;
  color: string;
}

export function MonthlyConsumptionChart({ logs, title, dataKey, color }: MonthlyConsumptionChartProps) {
  
  const dailyData = useMemo(() => {
    // Determine the reference month. If logs are available, use the month of the first log. Otherwise, use the current month.
    const referenceDate = logs.length > 0 && logs[0].timestamp?.toDate ? logs[0].timestamp.toDate() : new Date();

    // Defensively check if referenceDate is valid. If not, fallback to today.
    const validReferenceDate = isNaN(referenceDate.getTime()) ? new Date() : referenceDate;

    const monthStart = startOfMonth(validReferenceDate);
    const monthEnd = endOfMonth(validReferenceDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const dataByDay: Record<string, number> = {};
    
    logs.forEach(log => {
      if (log.timestamp?.toDate) {
        const dayKey = format(log.timestamp.toDate(), 'yyyy-MM-dd');
        if (!dataByDay[dayKey]) dataByDay[dayKey] = 0;
        dataByDay[dayKey] += log.liters;
      }
    });

    return daysInMonth.map(day => {
        const dayKey = format(day, 'yyyy-MM-dd');
        const dayLabel = format(day, 'dd');
        return {
            day: dayLabel,
            [dataKey]: dataByDay[dayKey] || 0,
        };
    });

  }, [logs, dataKey]);

  const hasData = useMemo(() => dailyData.some(d => typeof d[dataKey] === 'number' && d[dataKey] > 0), [dailyData, dataKey]);

  return (
    <Card className="bg-slate-800/50 border-slate-700 text-white col-span-1 rounded-lg p-4 h-full flex flex-col">
      <CardHeader className="p-2">
        <CardTitle className="text-white text-base">{title}</CardTitle>
        <CardDescription className="text-slate-400 text-xs">Litros consumidos por día en el mes seleccionado.</CardDescription>
      </CardHeader>
      <CardContent className="p-0 flex-grow relative">
        <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dailyData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background) / 0.8)',
                  borderColor: 'hsl(var(--border))',
                  color: 'hsl(var(--foreground))',
                  borderRadius: '0.5rem',
                  fontSize: '12px'
                }}
                labelFormatter={(label) => `Día ${label}`}
                formatter={(value: number, name: string) => [`${value.toFixed(1)} L`, name]}
              />
              <Legend wrapperStyle={{fontSize: "12px"}}/>
              <Area type="monotone" dataKey={dataKey} stroke={color} fillOpacity={1} fill={`url(#grad-${dataKey})`} />
            </AreaChart>
        </ResponsiveContainer>
        {!hasData && (
             <div className="absolute inset-0 flex items-center justify-center bg-slate-800/50">
                <p className="text-sm text-slate-400">No hay datos de consumo para mostrar en este mes.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
