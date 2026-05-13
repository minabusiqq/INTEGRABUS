'use client';
import type { AlcoholTest, Absence } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, ShieldQuestion, Trash2 } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { format, startOfDay } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

export interface StaffMember {
  name: string;
  rut: string;
}

interface ComplianceInfo {
    name: string;
    rut: string;
    status: 'CUMPLIÓ' | 'NO CUMPLIÓ' | 'JUSTIFICADO';
    lastTestTime: string | null;
    justificationReason?: string;
}

interface StaffComplianceDashboardProps {
  title: string;
  staff: StaffMember[];
  records: AlcoholTest[];
  onDeleteStaff?: (rut: string) => void;
  onJustify: (staffMember: StaffMember) => void;
  showDelete: boolean;
}

export function StaffComplianceDashboard({ title, staff, records, onDeleteStaff, showDelete, onJustify }: StaffComplianceDashboardProps) {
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

  const complianceData: ComplianceInfo[] = useMemo(() => {
    if (!currentDate) return [];
    const todayStr = format(currentDate.start, 'yyyy-MM-dd');
    
    return staff.map((member): ComplianceInfo => {
        const justifiedAbsence = absences?.find(a => 
            a.staffRut === member.rut &&
            a.startDate.toDate() <= currentDate.end &&
            a.endDate.toDate() >= currentDate.start
        );

        if (justifiedAbsence) {
            return {
                ...member,
                status: 'JUSTIFICADO',
                lastTestTime: null,
                justificationReason: justifiedAbsence.reason,
            };
        }

      const memberRecordsToday = records
        .filter(r => r.driverRut === member.rut && r.timestamp.startsWith(todayStr))
        .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      if (memberRecordsToday.length > 0) {
        return {
          ...member,
          status: 'CUMPLIÓ',
          lastTestTime: format(new Date(memberRecordsToday[0].timestamp), 'HH:mm'),
        };
      } else {
        return {
          ...member,
          status: 'NO CUMPLIÓ',
          lastTestTime: null,
        };
      }
    });
  }, [staff, records, absences, currentDate]);

  if (!isClient) {
      return (
          <Card>
              <CardHeader>
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>
                      Estado de cumplimiento del test de alcoholemia (días hábiles).
                  </CardDescription>
              </CardHeader>
              <CardContent><Skeleton className="h-40 w-full" /></CardContent>
          </Card>
      );
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>
                Estado de cumplimiento del test de alcoholemia (días hábiles).
            </CardDescription>
        </CardHeader>
        <CardContent>
             <div className="rounded-md border max-h-[400px] overflow-y-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>RUT</TableHead>
                            <TableHead>Último Test</TableHead>
                            <TableHead className="text-center">Estado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {complianceData.length > 0 ? complianceData.map(c => (
                            <TableRow key={c.rut}>
                                <TableCell className="font-medium">{c.name}</TableCell>
                                <TableCell>{c.rut}</TableCell>
                                <TableCell>{c.lastTestTime || '---'}</TableCell>
                                <TableCell className="text-center">
                                    {c.status === 'CUMPLIÓ' && <Badge className='bg-green-100 text-green-800 border-green-200'><CheckCircle className='mr-1 h-3 w-3' />Cumplió</Badge>}
                                    {c.status === 'NO CUMPLIÓ' && <Badge variant="destructive" className='animate-pulse'><AlertCircle className='mr-1 h-3 w-3' />No cumplió</Badge>}
                                    {c.status === 'JUSTIFICADO' && <Badge variant="secondary"><ShieldQuestion className='mr-1 h-3 w-3' />Justificado ({c.justificationReason})</Badge>}
                                </TableCell>
                                <TableCell className="text-right">
                                    {c.status === 'NO CUMPLIÓ' && (
                                        <Button variant="outline" size="sm" onClick={() => onJustify(c)}>
                                            Justificar Ausencia
                                        </Button>
                                    )}
                                    {showDelete && onDeleteStaff && (
                                        <Button variant="ghost" size="icon" className="ml-2 text-destructive hover:text-destructive/80" onClick={() => onDeleteStaff(c.rut)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">No hay personal para monitorear.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
  );
}
