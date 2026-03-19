'use client';
import type { Driver } from '@/lib/types';
import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { UserCheck, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

/**
 * Este componente ha sido neutralizado ya que el módulo de Licencias y Exámenes fue eliminado.
 * Se mantiene el archivo para evitar errores de importación en otros lugares, pero no muestra alertas.
 */
export function ExpiringDriverDocumentsAlerts({ drivers, isLoading }: { drivers: Driver[], isLoading: boolean }) {
  const router = useRouter();
  
  return (
    <Card 
        onClick={() => router.push('/drivers')}
        className="border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden border-green-200 bg-green-50/10"
    >
        <CardHeader className="p-3 pb-2 border-b bg-muted/5">
            <CardTitle className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-green-700">
                <Users className="h-3.5 w-3.5" /> EXPEDIENTES PERSONAL
            </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex flex-col justify-center items-center flex-grow text-center">
            <UserCheck className="h-14 w-14 text-green-500 mb-3 opacity-20" />
            <p className="text-[11px] font-black text-green-700 uppercase tracking-widest leading-tight text-center">Personal al Día</p>
        </CardContent>
    </Card>
  );
}
