'use client';
import { useMemo, useState, useEffect } from 'react';
import type { AlcoholTest, Driver } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target } from 'lucide-react';
import { format } from 'date-fns';

interface DailyComplianceChartProps {
  records: AlcoholTest[];
  drivers: Driver[];
}

export function DailyComplianceChart({ records, drivers }: DailyComplianceChartProps) {
  const [todayString, setTodayString] = useState('');

  useEffect(() => {
    setTodayString(format(new Date(), 'yyyy-MM-dd'));
  }, []);

  const testsToday = useMemo(() => {
    if (!todayString || !records) return 0;
    
    return records.filter(r => {
        try {
            return r.timestamp.startsWith(todayString);
        } catch {
            return false;
        }
    }).length;
  }, [records, todayString]);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Tests Registrados Hoy</CardTitle>
        <CardDescription>Conteo total de tests de alcoholemia realizados en el día actual.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center">
         <div className="flex flex-col items-center justify-center text-center p-4">
            <Target className="h-16 w-16 text-primary mb-4" />
            <p className="text-5xl font-bold">{testsToday}</p>
            <p className="text-muted-foreground mt-2">Pruebas realizadas hoy</p>
        </div>
      </CardContent>
    </Card>
  );
}
