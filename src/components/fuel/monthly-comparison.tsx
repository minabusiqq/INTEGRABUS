'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { FuelLog } from '@/lib/types';

export function MonthlyComparison({ allLogs, dateRange }: { allLogs: FuelLog[], dateRange?: any }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  const data = useMemo(() => {
    const getSafeDate = (log: any) => log.timestamp?.toDate ? log.timestamp.toDate() : (log.date ? new Date(log.date + 'T12:00:00') : new Date());
    const from = dateRange?.from ? startOfDay(dateRange.from) : startOfMonth(new Date());
    const to = dateRange?.to ? endOfDay(dateRange.to) : endOfMonth(new Date());
    
    const currLogs = allLogs.filter(log => { const d = getSafeDate(log); return d >= from && d <= to; });
    const currCons = currLogs.reduce((acc, log) => acc + (Number(log.liters) || 0), 0);

    const diff = to.getTime() - from.getTime();
    const prevStart = new Date(from.getTime() - diff - 1);
    const prevEnd = new Date(from.getTime() - 1);
    
    const prevLogs = allLogs.filter(log => { const d = getSafeDate(log); return d >= prevStart && d <= prevEnd; });
    const prevCons = prevLogs.reduce((acc, log) => acc + (Number(log.liters) || 0), 0);

    const delta = currCons - prevCons;
    return {
      currCons,
      delta,
      perc: prevCons > 0 ? (delta / prevCons) * 100 : 0,
      type: delta > 0.1 ? 'inc' : delta < -0.1 ? 'dec' : 'same'
    };
  }, [allLogs, dateRange, isClient]);

  if (!isClient) return null;

  return (
    <Card className="border-slate-200">
      <CardHeader><CardTitle className="text-lg font-black uppercase text-slate-800">Comparativa</CardTitle></CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-slate-50 rounded-xl border-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Carga Período Actual</p>
            <p className="text-3xl font-black">{data.currCons.toLocaleString('es-CL')} L</p>
        </div>
        <div className="p-4 bg-slate-50 rounded-xl border-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Variación Vs Anterior</p>
            <div className="flex items-center gap-2">
                {data.type === 'inc' ? <TrendingUp className="text-red-500 h-5 w-5" /> : <TrendingDown className="text-green-500 h-5 w-5" />}
                <p className={`text-2xl font-black ${data.type === 'inc' ? 'text-red-600' : 'text-green-600'}`}>
                    {data.perc.toFixed(1)}%
                </p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}