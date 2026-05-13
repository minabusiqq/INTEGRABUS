'use client';
import type { ServiceSchedule, AlcoholTest, Driver, Absence } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useMemo, useState, useEffect } from 'react';
import { format, startOfDay } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '../ui/button';
import { AlertCircle, CheckCircle, ShieldQuestion } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

interface DriverComplianceDashboardProps {
    schedules: ServiceSchedule[];
    records: AlcoholTest[];
    drivers: Driver[];
    onJustify: (driver: Driver) => void;
}

interface ComplianceInfo {
    driverId: string;
    driverName: string;
    driverRut: string;
    status: 'CUMPLIÓ' | 'NO CUMPLIÓ' | 'JUSTIFICADO';
    lastTestTime: string | null;
    justificationReason?: string;
}

export function DriverComplianceDashboard({ schedules, records, drivers, onJustify }: DriverComplianceDashboardProps) {
    const firestore = useFirestore();
    const [currentDate, setCurrentDate] = useState<{ start: Date; end: Date } | null>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        const now = new Date();
        setCurrentDate({
            start: startOfDay(now),
            end: now,
        });
        setIsClient(true);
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
    
    const scheduledDriversToday = useMemo(() => {
        if (!currentDate) return [];
        const driverIds = new Set<string>();
        schedules.forEach(s => {
            if (format(new Date(s.date + "T00:00:00"), 'yyyy-MM-dd') === format(currentDate.start, 'yyyy-MM-dd')) {
                driverIds.add(s.driver1Id);
                if (s.driver2Id) {
                    driverIds.add(s.driver2Id);
                }
            }
        });
        return drivers.filter(d => driverIds.has(d.id));
    }, [schedules, drivers, currentDate]);

    const complianceData: ComplianceInfo[] = useMemo(() => {
        if (!currentDate) return [];
        const todayStr = format(currentDate.start, 'yyyy-MM-dd');

        return scheduledDriversToday.map((driver): ComplianceInfo => {
            const justifiedAbsence = absences?.find(a => 
                a.staffRut === driver.rut &&
                a.startDate.toDate() <= currentDate.end &&
                a.endDate.toDate() >= currentDate.start
            );
            
            if (justifiedAbsence) {
                return {
                    driverId: driver.id,
                    driverName: driver.fullName,
                    driverRut: driver.rut,
                    status: 'JUSTIFICADO',
                    lastTestTime: null,
                    justificationReason: justifiedAbsence.reason,
                };
            }

            const driverRecordsToday = records
                .filter(r => r.driverRut === driver.rut && r.timestamp.startsWith(todayStr))
                .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

            if (driverRecordsToday.length > 0) {
                return {
                    driverId: driver.id,
                    driverName: driver.fullName,
                    driverRut: driver.rut,
                    status: 'CUMPLIÓ',
                    lastTestTime: format(new Date(driverRecordsToday[0].timestamp), 'HH:mm')
                };
            } else {
                return {
                    driverId: driver.id,
                    driverName: driver.fullName,
                    driverRut: driver.rut,
                    status: 'NO CUMPLIÓ',
                    lastTestTime: null,
                };
            }
        });
    }, [scheduledDriversToday, records, absences, currentDate]);
    
    if (!isClient) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Cumplimiento de Conductores Programados (Hoy)</CardTitle>
                    <CardDescription>
                        Estado del test de alcoholemia para los conductores con servicios programados para el día de hoy.
                    </CardDescription>
                </CardHeader>
                <CardContent><Skeleton className="h-48 w-full" /></CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Cumplimiento de Conductores Programados (Hoy)</CardTitle>
                <CardDescription>
                    Estado del test de alcoholemia para los conductores con servicios programados para el día de hoy.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="rounded-md border max-h-[400px] overflow-y-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Conductor</TableHead>
                                <TableHead>Estado Cumplimiento</TableHead>
                                <TableHead>Último Test (Hoy)</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {complianceData.length > 0 ? complianceData.map(c => (
                                <TableRow key={c.driverId}>
                                    <TableCell>
                                        <div className="font-medium">{c.driverName}</div>
                                        <div className="text-sm text-muted-foreground">{c.driverRut}</div>
                                    </TableCell>
                                    <TableCell>
                                        {c.status === 'CUMPLIÓ' && <Badge className='bg-green-100 text-green-800 border-green-200'><CheckCircle className='mr-1 h-3 w-3' />Cumplió</Badge>}
                                        {c.status === 'NO CUMPLIÓ' && <Badge variant="destructive" className='animate-pulse'><AlertCircle className='mr-1 h-3 w-3' />No cumplió</Badge>}
                                        {c.status === 'JUSTIFICADO' && <Badge variant="secondary"><ShieldQuestion className='mr-1 h-3 w-3' />Justificado ({c.justificationReason})</Badge>}
                                    </TableCell>
                                    <TableCell>{c.lastTestTime || '---'}</TableCell>
                                    <TableCell className="text-right">
                                        {c.status === 'NO CUMPLIÓ' && (
                                            <Button variant="outline" size="sm" onClick={() => {
                                                const driver = drivers.find(d => d.id === c.driverId);
                                                if (driver) onJustify(driver);
                                            }}>
                                                Justificar Ausencia
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">No hay conductores con servicios programados para hoy.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                 </div>
            </CardContent>
        </Card>
    );
}
