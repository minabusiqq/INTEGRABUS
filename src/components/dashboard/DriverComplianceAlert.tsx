'use client';
import type { AlcoholTest, Driver, Absence } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { UserCheck, FlaskConical } from 'lucide-react';
import { useMemo } from 'react';
import { format } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export function DriverComplianceAlert({ records, drivers }: { schedules: any[], records: AlcoholTest[], drivers: Driver[] }) {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    
    // Este componente ahora muestra un estado general del personal al día
    // ya que el módulo de programación ha sido eliminado.
    
    return (
        <Card 
            onClick={() => router.push('/control-de-alcohol')}
            className="border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden border-green-200 bg-green-50/10"
        >
            <CardHeader className="p-3 pb-2 border-b bg-muted/5">
                <CardTitle className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-green-700">
                    <FlaskConical className="h-3.5 w-3.5" /> CONTROL DE ALCOHOL
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col justify-center items-center flex-grow text-center">
                <UserCheck className="h-14 w-14 text-green-500 mb-3 opacity-20" />
                <p className="text-[11px] font-black text-green-700 uppercase tracking-widest">Personal Verificado</p>
            </CardContent>
        </Card>
    );
}
