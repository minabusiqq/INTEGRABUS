'use client';
import type { ServiceSchedule, AlcoholTest, Driver, Absence } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { UserCheck, AlertTriangle } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { format, startOfDay } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { Button } from '../ui/button';
import Link from 'next/link';

interface DriverComplianceAlertProps {
    schedules: ServiceSchedule[];
    records: AlcoholTest[];
    drivers: Driver[];
}

export function DriverComplianceAlert({ schedules, records, drivers }: DriverComplianceAlertProps) {
    const firestore = useFirestore();
    const [currentDate, setCurrentDate] = useState<{ start: Date; end: Date } | null>(null);

    useEffect(() => {
        const now = new Date();
        setCurrentDate({
            start: startOfDay(now),
            end: now,
        });
    }, []);

    const absencesQuery = useMemoFirebase(
        () => firestore && currentDate
            ? query(
                collection(firestore, 'absences'),
                where('startDate', '<=', Timestamp.fromDate(currentDate.end)),
              )
            : null,
        [firestore, currentDate]
    );
    const { data: absences } = useCollection<Absence>(absencesQuery);
    
    const complianceStats = useMemo(() => {
        if (!currentDate) {
            return { nonCompliantCount: 0, showLink: false };
        }

        const driverIds = new Set<string>();
        schedules.forEach(s => {
            if (format(new Date(s.date + "T00:00:00"), 'yyyy-MM-dd') === format(currentDate.start, 'yyyy-MM-dd')) {
                driverIds.add(s.driver1Id);
                if (s.driver2Id) {
                    driverIds.add(s.driver2Id);
                }
            }
        });
        
        if (driverIds.size === 0) {
            return { nonCompliantCount: 0, showLink: false };
        }

        const todayStr = format(currentDate.start, 'yyyy-MM-dd');
        let nonCompliantCount = 0;

        driverIds.forEach(driverId => {
            const driver = drivers.find(d => d.id === driverId);
            if (!driver) return;

            const hasJustifiedAbsence = absences?.some(a => 
                a.staffRut === driver.rut &&
                a.startDate.toDate() <= currentDate.end &&
                a.endDate.toDate() >= currentDate.start
            );
            
            if (hasJustifiedAbsence) return;

            const hasRecordToday = records.some(r => r.driverRut === driver.rut && r.timestamp.startsWith(todayStr));
            
            if (!hasRecordToday) {
                nonCompliantCount++;
            }
        });

        return { nonCompliantCount, showLink: true };
    }, [schedules, records, drivers, absences, currentDate]);


    if (complianceStats.nonCompliantCount > 0) {
        return (
            <Card className="border-red-500/50 bg-red-500/5 cursor-pointer hover:bg-red-500/10 transition-colors w-full max-w-md animate-pulse">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="h-5 w-5" />
                        Alerta de Cumplimiento
                    </CardTitle>
                    <CardDescription>
                        {complianceStats.nonCompliantCount} conductor(es) programados para hoy no han realizado su test de alcoholemia.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild variant="secondary" size="sm">
                        <Link href="/control-de-alcohol">
                            Ir a Control de Alcohol
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }


    return (
        <Card className="border-green-500/50 bg-green-500/5 w-full max-w-md">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                    <UserCheck className="h-5 w-5" />
                    Conductores al Día
                </CardTitle>
                <CardDescription>
                   Todos los conductores programados para hoy han cumplido con su test de alcoholemia.
                </CardDescription>
            </CardHeader>
        </Card>
    );
}
