'use client';
import type { Novedad } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ShieldAlert, CheckCircle, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

export function NovedadAlerts({ novedades }: { novedades: Novedad[] }) {
    const router = useRouter();

    const activeNovedades = useMemo(() => 
        (novedades || []).filter(n => n.status !== 'cerrado'), 
    [novedades]);
    
    const activeCount = activeNovedades.length;
    const isCritical = activeNovedades.some(n => n.status === 'alerta_roja');

    return (
        <Card 
            onClick={() => router.push('/novedades')}
            className={cn(
                "border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden",
                activeCount > 0 
                    ? (isCritical ? "border-red-500 bg-red-50/20" : "border-orange-400 bg-orange-50/20")
                    : "border-green-200 bg-green-50/10"
            )}
        >
            <CardHeader className="p-3 pb-2 border-b bg-muted/5">
                <CardTitle className={cn(
                    "flex items-center gap-2 text-[11px] font-black uppercase tracking-wider",
                    activeCount > 0 ? (isCritical ? "text-red-700" : "text-[#b45309]") : "text-green-700"
                )}>
                    <ShieldAlert className="h-3.5 w-3.5" /> GESTIÓN DE NOVEDADES
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col justify-center items-center flex-grow text-center">
                {activeCount > 0 ? (
                    <>
                        <div className={cn("text-7xl font-black mb-1", isCritical ? "text-red-600" : "text-orange-600")}>{activeCount}</div>
                        <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Casos Activos</p>
                    </>
                ) : (
                    <>
                        <CheckCircle className="h-14 w-14 text-green-500 mb-3 opacity-20" />
                        <p className="text-[11px] font-black text-green-700 uppercase tracking-widest">Sin Casos Abiertos</p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
