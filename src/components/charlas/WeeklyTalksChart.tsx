'use client';
import { useMemo, useState, useEffect } from 'react';
import type { Talk } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { subDays, format, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

interface WeeklyTalksChartProps {
  talks: Talk[];
}

export function WeeklyTalksChart({ talks }: WeeklyTalksChartProps) {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(startOfDay(new Date()));
  }, []);

  const weeklyData = useMemo(() => {
    if (!today) return [];

    const days = Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      const talksOnThisDay = talks.filter(talk => {
        const talkDate = talk.date.toDate();
        return format(talkDate, 'yyyy-MM-dd') === dateStr;
      }).length;
      
      return {
        dateLabel: format(date, 'EEE dd', { locale: es }).replace('.', ''),
        'Charlas': talksOnThisDay,
      };
    }).reverse(); 
    
    return days;
  }, [talks, today]);

  return (
    <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border)/0.5)" />
            <XAxis
              dataKey="dateLabel"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={20}
            />
             <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '0.5rem',
              }}
               formatter={(value: number) => [`${value} charla(s)`, "Total"]}
            />
            <Bar dataKey="Charlas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
    </div>
  );
}
