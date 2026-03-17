'use client';
import type { ServiceSchedule, AlcoholTest, Driver, Absence } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { UserCheck, FlaskConical } from 'lucide-react';
import { useMemo } from 'react';
import { format } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export function DriverComplianceAlert({ schedules, records, drivers }: { schedules: ServiceSchedule[], records: AlcoholTest[], drivers: Driver[] }) {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endToday = new Date();
    endToday.setHours(23, 59, 59, 999);

    const absencesQuery = useMemoFirebase(
        () => (firestore && user && !isUserLoading ? query(collection(firestore, 'absences'), where('startDate', '<=', Timestamp.fromDate(endToday))) : null),
        [firestore, user, isUserLoading]
    );
    const { data: absences } = useCollection<Absence>(absencesQuery);
    
    const nonCompliantCount = useMemo(() => {
        const todayStr = format(today, 'yyyy-MM-dd');
        const driverIds = new Set<string>();
        
        if (!schedules || !drivers) return 0;

        schedules.forEach(s => {
            if (s.date === todayStr) {
                driverIds.add(String(s.driver1Id));
                if (s.driver2Id && s.driver2Id !== 'none' && s.driver2Id !== '') {
                    driverIds.add(String(s.driver2Id));
                }
            }
        });
        
        let count = 0;
        driverIds.forEach(id => {
            const d = drivers.find(drv => String(drv.id) === id);
            if (!d) return;
            
            const isAbsence = (absences || []).some(a => 
                a.staffRut === d.rut && 
                a.startDate.toDate() <= endToday && 
                a.endDate.toDate() >= today
            );
            
            if (isAbsence) return;
            
            const hasTest = (records || []).some(r => 
                r.driverRut === d.rut && 
                r.timestamp.startsWith(todayStr)
            );
            
            if (!hasTest) count++;
        });
        return count;
    }, [schedules, records, drivers, absences]);

    return (
        <Card 
            onClick={() => router.push('/control-de-alcohol')}
            className={cn(
                "border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden",
                nonCompliantCount > 0 ? "border-red-500 bg-red-50/20" : "border-green-200 bg-green-50/10"
            )}
        >
            <CardHeader className="p-3 pb-2 border-b bg-muted/5">
                <CardTitle className={cn(
                    "flex items-center gap-2 text-[11px] font-black uppercase tracking-wider",
                    nonCompliantCount > 0 ? "text-red-700" : "text-green-700"
                )}>
                    <FlaskConical className="h-3.5 w-3.5" /> TEST DE ALCOHOL
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col justify-center items-center flex-grow text-center">
                {nonCompliantCount > 0 ? (
                    <>
                        <div className="text-7xl font-black text-red-600 mb-1">{nonCompliantCount}</div>
                        <p className="text-[11px] font-black text-red-800 uppercase tracking-widest">Sin Control Hoy</p>
                    </>
                ) : (
                    <>
                        <UserCheck className="h-14 w-14 text-green-500 mb-3 opacity-20" />
                        <p className="text-[11px] font-black text-green-700 uppercase tracking-widest">Personal al Día</p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
