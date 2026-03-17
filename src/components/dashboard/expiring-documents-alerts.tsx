'use client';
import type { Vehicle } from '@/lib/types';
import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ShieldCheck, Truck, AlertTriangle } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';
import { cn, getVehicleDisplayName } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Badge } from '../ui/badge';

export function ExpiringDocumentsAlerts({ vehicles, isLoading }: { vehicles: Vehicle[], isLoading: boolean }) {
  const router = useRouter();
  
  const alerts = useMemo(() => {
    if (isLoading || !vehicles) return [];
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const results: any[] = [];
    vehicles.forEach(v => {
      const docs = [
        { type: 'Rev. Técnica', date: v.nextTechnicalRevisionDate },
        { type: 'SOAP', date: v.nextInsuranceDate },
        { type: 'Permiso Circ.', date: v.nextCirculationPermitDate }
      ];
      docs.forEach(d => {
        if (d.date && String(d.date).includes('-')) {
          try {
            const diff = differenceInDays(parseISO(String(d.date)), today);
            if (diff <= 60) results.push({ name: getVehicleDisplayName(v), docType: d.type, daysLeft: diff });
          } catch (e) {}
        }
      });
    });
    return results.sort((a, b) => a.daysLeft - b.daysLeft);
  }, [vehicles, isLoading]);

  const hasAlerts = alerts.length > 0;

  return (
    <Card 
        onClick={() => router.push('/fleet')}
        className={cn(
            "border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden",
            hasAlerts ? "border-[#b45309] bg-orange-50/20" : "border-green-200 bg-green-50/10"
        )}
    >
        <CardHeader className="p-3 pb-2 border-b bg-muted/5">
            <CardTitle className={cn(
                "flex items-center gap-2 text-[11px] font-black uppercase tracking-wider",
                hasAlerts ? "text-[#b45309]" : "text-green-700"
            )}>
                <Truck className="h-3.5 w-3.5" /> DOCUMENTACIÓN FLOTA
            </CardTitle>
        </CardHeader>
        <CardContent className="p-3 flex flex-col flex-grow">
            {hasAlerts ? (
                <div className="space-y-2 overflow-y-auto max-h-[160px] pr-1">
                    {alerts.slice(0, 4).map((a, i) => (
                        <div key={i} className="flex flex-col p-2 rounded bg-white/80 border border-orange-100 shadow-sm">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] font-black text-slate-900 uppercase truncate pr-2">{a.name}</span>
                                <Badge className={cn(
                                    "h-4 text-[8px] font-black border-none",
                                    a.daysLeft < 0 ? "bg-red-600" : "bg-orange-600"
                                )}>
                                    {a.daysLeft < 0 ? `VENCIDO` : `EN ${a.daysLeft}D`}
                                </Badge>
                            </div>
                            <span className="text-[8px] text-orange-700/80 font-bold uppercase tracking-tighter">{a.docType}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center flex-grow">
                    <ShieldCheck className="h-14 w-14 text-green-500 mb-3 opacity-20" />
                    <p className="text-[11px] font-black text-green-700 uppercase tracking-widest">Flota al Día</p>
                </div>
            )}
        </CardContent>
    </Card>
  );
}
