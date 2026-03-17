'use client';

import { useMemo, useState, useEffect } from 'react';
import type { FuelLog } from '@/lib/types';
import { subMonths, startOfMonth, endOfMonth, startOfDay, endOfDay, differenceInDays, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MonthlyComparisonProps {
  allLogs: FuelLog[];
  dateRange?: { from?: Date; to?: Date };
}

const StatCard = ({ title, value, change, changeType, description }: { title: string, value: string, change?: string, changeType?: 'increase' | 'decrease' | 'same', description?: string }) => (
    <div className="rounded-lg border bg-card text-card-foreground p-4">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        {change && (
            <div className={`flex items-center text-xs mt-1 ${changeType === 'increase' ? 'text-red-500' : 'text-green-500'}`}>
                {changeType === 'increase' && <TrendingUp className="h-4 w-4 mr-1" />}
                {changeType === 'decrease' && <TrendingDown className="h-4 w-4 mr-1" />}
                {changeType === 'same' && <Minus className="h-4 w-4 mr-1" />}
                <span>{change}</span>
            </div>
        )}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
    </div>
);


export function MonthlyComparison({ allLogs, dateRange }: MonthlyComparisonProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const comparisonData = useMemo(() => {
    if (!isClient) {
      return {
        currentConsumption: 0,
        previousConsumption: 0,
        difference: 0,
        percentageChange: 0,
        changeType: 'same' as 'same',
        currentPeriodLabel: "Carga Total",
        comparisonLabel: "Comparación",
      };
    }

    // If no date range is provided, default to the current month for comparison.
    const from = dateRange?.from ? startOfDay(dateRange.from) : startOfMonth(new Date());
    const to = dateRange?.to ? endOfDay(dateRange.to) : endOfMonth(new Date());
    
    const currentPeriodLogs = allLogs.filter(log => {
      if (!log.timestamp?.toDate) return false;
      const logDate = log.timestamp.toDate();
      return logDate >= from && logDate <= to;
    });
    const currentConsumption = currentPeriodLogs.reduce((acc, log) => acc + log.liters, 0);

    const diffInMs = to.getTime() - from.getTime();
    const prevPeriodEnd = new Date(from.getTime() - 1);
    const prevPeriodStart = new Date(prevPeriodEnd.getTime() - diffInMs);
    
    const previousPeriodLogs = allLogs.filter(log => {
      if (!log.timestamp?.toDate) return false;
      const logDate = log.timestamp.toDate();
      return logDate >= prevPeriodStart && logDate <= prevPeriodEnd;
    });
    const previousConsumption = previousPeriodLogs.reduce((acc, log) => acc + log.liters, 0);

    let difference = 0;
    let percentageChange = 0;
    let changeType: 'increase' | 'decrease' | 'same' = 'same';

    if (previousConsumption > 0) {
      difference = currentConsumption - previousConsumption;
      percentageChange = (difference / previousConsumption) * 100;
      if (difference > 0.1) changeType = 'increase';
      if (difference < -0.1) changeType = 'decrease';
    }
    
    const periodLabel = dateRange?.from 
        ? `Carga Total (${format(dateRange.from, 'dd MMM', { locale: es })} - ${format(dateRange.to || dateRange.from, 'dd MMM', { locale: es })})`
        : "Carga Total del Mes Actual";


    return {
      currentConsumption,
      previousConsumption,
      difference,
      percentageChange,
      changeType,
      currentPeriodLabel: periodLabel,
      comparisonLabel: dateRange?.from ? "Comparación con Período Anterior" : "Comparación con Mes Anterior",
    };
  }, [allLogs, dateRange, isClient]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Análisis Comparativo</CardTitle>
        <CardDescription>Carga de combustible en el período seleccionado versus el período anterior equivalente.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard 
            title={comparisonData.currentPeriodLabel}
            value={`${comparisonData.currentConsumption.toLocaleString('es-CL', { maximumFractionDigits: 1 })} L`}
        />
        {comparisonData.previousConsumption > 0 ? (
            <StatCard 
                title={comparisonData.comparisonLabel}
                value={`${comparisonData.difference.toLocaleString('es-CL', { maximumFractionDigits: 1, signDisplay: 'always' })} L`}
                change={`${comparisonData.percentageChange.toFixed(1)}%`}
                changeType={comparisonData.changeType}
            />
        ) : (
             <div className="rounded-lg border bg-muted/50 p-4 flex items-center justify-center">
                 <p className="text-sm text-muted-foreground text-center">No hay registros de combustible para el período anterior.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
