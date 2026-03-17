'use client';
import type { Driver } from '@/lib/types';
import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { UserCheck, Users, AlertCircle } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export function ExpiringDriverDocumentsAlerts({ drivers, isLoading }: { drivers: Driver[], isLoading: boolean }) {
  const router = useRouter();
  
  const alertsCount = useMemo(() => {
    if (isLoading || !drivers) return 0;
    const today = new Date();
    today.setHours(0,0,0,0);
    let count = 0;
    drivers.forEach(d => {
      const docs = [d.licenseExpiryDate, d.nextOccupationalExamDate, d.proximosExamenesGranAlturaGeografica, d.proximaEvaluacionPsicolaboral];
      docs.forEach(date => {
        if (date && String(date).includes('-')) {
          try {
            if (differenceInDays(parseISO(String(date)), today) <= 60) count++;
          } catch (e) {}
        }
      });
    });
    return count;
  }, [drivers, isLoading]);

  return (
    <Card 
        onClick={() => router.push('/drivers')}
        className={cn(
            "border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden",
            alertsCount > 0 ? "border-red-300 bg-red-50/20" : "border-green-200 bg-green-50/10"
        )}
    >
        <CardHeader className="p-3 pb-2 border-b bg-muted/5">
            <CardTitle className={cn(
                "flex items-center gap-2 text-[11px] font-black uppercase tracking-wider",
                alertsCount > 0 ? "text-red-700" : "text-green-700"
            )}>
                <Users className="h-3.5 w-3.5" /> EXPEDIENTES PERSONAL
            </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex flex-col justify-center items-center flex-grow text-center">
            {alertsCount > 0 ? (
                <>
                    <div className="text-7xl font-black text-red-600 mb-1">{alertsCount}</div>
                    <p className="text-[11px] font-black text-red-800 uppercase tracking-widest">Alertas Activas</p>
                </>
            ) : (
                <>
                    <UserCheck className="h-14 w-14 text-green-500 mb-3 opacity-20" />
                    <p className="text-[11px] font-black text-green-700 uppercase tracking-widest leading-tight text-center">Personal al Día</p>
                </>
            )}
        </CardContent>
    </Card>
  );
}
