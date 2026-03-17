'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { TireMeasurement, Vehicle } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { History, Printer, CalendarDays, Gauge, Activity, TrendingDown, Layers, FileDown } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { generatePrintableMeasurementReportHTML } from './printable-measurement-report';
import { generatePrintableWearReportHTML } from './printable-wear-report';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/firebase/settings-provider';
import { useMemo, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MeasurementHistoryProps {
  vehicle: Vehicle;
}

const getBadgeInfo = (value: number) => {
    if (value <= 6.9) return { text: 'Crítico', className: 'bg-red-500 text-white' };
    if (value <= 8.9) return { text: 'Alerta', className: 'bg-yellow-500 text-yellow-900' };
    return { text: 'Óptimo', className: 'bg-green-500 text-white' };
}

export function MeasurementHistory({ vehicle }: MeasurementHistoryProps) {
  const firestore = useFirestore();
  const { minabusLogoUrl } = useSettings();
  
  const measurementsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, `vehicles/${vehicle.id}/tireMeasurements`),
            orderBy('measuredAt', 'desc'),
            limit(150)
          )
        : null,
    [firestore, vehicle.id]
  );

  const { data: measurements, isLoading } = useCollection<TireMeasurement>(measurementsQuery);

  const groupedSessions = useMemo(() => {
    if (!measurements) return [];
    const sessionsMap: Record<string, { date: Date, mileage: number, tires: TireMeasurement[] }> = {};
    measurements.forEach(m => {
        const dateObj = m.measuredAt?.toDate ? m.measuredAt.toDate() : new Date();
        const sessionKey = format(dateObj, 'yyyy-MM-dd HH:mm');
        if (!sessionsMap[sessionKey]) {
            sessionsMap[sessionKey] = { date: dateObj, mileage: m.vehicleMileage, tires: [] };
        }
        sessionsMap[sessionKey].tires.push(m);
    });
    return Object.values(sessionsMap).sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [measurements]);

  const tireTrends = useMemo(() => {
    if (!measurements) return {};
    const trends: Record<string, TireMeasurement[]> = {};
    measurements.forEach(m => {
        if (!trends[m.tirePositionId]) trends[m.tirePositionId] = [];
        trends[m.tirePositionId].push(m);
    });
    return trends;
  }, [measurements]);

  const handlePrintAll = () => {
    if (!vehicle || !measurements) return;
    const htmlContent = generatePrintableMeasurementReportHTML({ vehicle, measurements, minabusLogoUrl });
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 500);
    }
  };

  const handlePrintTrends = () => {
    if (!vehicle || Object.keys(tireTrends).length === 0) return;
    const htmlContent = generatePrintableWearReportHTML({ vehicle, tireTrends, minabusLogoUrl });
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 500);
    }
  };

  const handlePrintSession = (e: React.MouseEvent, sessionTires: TireMeasurement[]) => {
    e.stopPropagation();
    if (!vehicle) return;
    const htmlContent = generatePrintableMeasurementReportHTML({ vehicle, measurements: sessionTires, minabusLogoUrl });
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 500);
    }
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-64 w-full" /></div>;

  if (!measurements || measurements.length === 0) {
    return (
      <Card className="border-dashed py-10 text-center opacity-50">
        <CardContent>
          <Activity className="h-10 w-10 mx-auto mb-2" />
          <p>Sin historial de mediciones para este vehículo.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
        <Tabs defaultValue="sessions" className="w-full">
            <div className="flex items-center justify-between mb-4">
                <TabsList className="bg-muted/50 p-1">
                    <TabsTrigger value="sessions" className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4" />
                        Control por Fecha
                    </TabsTrigger>
                    <TabsTrigger value="history" className="flex items-center gap-2">
                        <History className="h-4 w-4" />
                        Historial Completo
                    </TabsTrigger>
                    <TabsTrigger value="trends" className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4" />
                        Análisis Desgaste
                    </TabsTrigger>
                </TabsList>
                <Button onClick={handlePrintAll} variant="outline" size="sm" className="hidden sm:flex">
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir Todo
                </Button>
            </div>

            <TabsContent value="sessions">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Sesiones de Control Registradas</CardTitle>
                        <CardDescription>Visualización agrupada para auditoría de estado general por fecha.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full space-y-3">
                            {groupedSessions.map((session, index) => (
                                <AccordionItem 
                                    key={index} 
                                    value={`session-${index}`} 
                                    className="border rounded-lg overflow-hidden px-4 bg-card hover:bg-muted/10 transition-colors"
                                >
                                    <AccordionTrigger className="hover:no-underline py-4">
                                        <div className="flex flex-wrap items-center gap-4 text-left w-full pr-4">
                                            <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-md">
                                                <CalendarDays className="h-4 w-4" />
                                                <span className="font-bold text-sm">
                                                    {format(session.date, "dd MMM yyyy", { locale: es }).toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground bg-muted px-2 py-1 rounded">
                                                <Gauge className="h-4 w-4 text-blue-600" />
                                                <span className="text-sm font-black">{session.mileage.toLocaleString('es-CL')} KM</span>
                                            </div>
                                            
                                            <div className="ml-auto flex items-center gap-4">
                                                <Button 
                                                    size="sm" 
                                                    variant="ghost" 
                                                    className="h-8 px-2 text-primary hover:bg-primary/10 flex items-center gap-1"
                                                    onClick={(e) => handlePrintSession(e, session.tires)}
                                                >
                                                    <Printer className="h-4 w-4" />
                                                    <span className="text-[10px] font-bold uppercase hidden sm:inline">Imprimir Control</span>
                                                </Button>
                                                <div className="flex -space-x-2">
                                                    {session.tires.map((t, idx) => (
                                                        <div 
                                                            key={idx} 
                                                            className={cn(
                                                                "w-3 h-3 rounded-full border border-background shadow-sm",
                                                                getBadgeInfo(t.averageDepth).className.split(' ')[0]
                                                            )}
                                                            title={`${t.tirePositionLabel}: ${t.averageDepth.toFixed(1)}mm`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="pt-2 pb-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-2">
                                            {session.tires.map((tire) => {
                                                const badge = getBadgeInfo(tire.averageDepth);
                                                return (
                                                    <div key={tire.id} className="border rounded-md p-3 bg-muted/30 relative shadow-sm">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <p className="text-[10px] font-black uppercase text-primary tracking-tighter">{tire.tirePositionLabel}</p>
                                                            <Badge className={cn("text-[9px] py-0 h-4", badge.className)}>{badge.text}</Badge>
                                                        </div>
                                                        <div className="flex items-end gap-1">
                                                            <span className="text-2xl font-black">{tire.averageDepth.toFixed(1)}</span>
                                                            <span className="text-[10px] text-muted-foreground font-bold pb-1">mm</span>
                                                        </div>
                                                        <div className="mt-2 grid grid-cols-3 gap-1 text-[9px] font-mono text-muted-foreground border-t pt-2">
                                                            <div>S1: {tire.groove1}</div>
                                                            <div className="border-x text-center">S2: {tire.groove2}</div>
                                                            <div className="text-right">S3: {tire.groove3}</div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="history">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Layers className="h-5 w-5" />
                            Registro Histórico Detallado
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Fecha</TableHead>
                                        <TableHead>Kilometraje</TableHead>
                                        <TableHead>Posición</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Promedio (mm)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {measurements.map((m) => {
                                        const badge = getBadgeInfo(m.averageDepth);
                                        return (
                                            <TableRow key={m.id}>
                                                <TableCell className="text-xs">{format(m.measuredAt.toDate(), "dd/MM/yy HH:mm")}</TableCell>
                                                <TableCell className="text-xs font-bold">{m.vehicleMileage.toLocaleString('es-CL')} KM</TableCell>
                                                <TableCell className="text-xs font-medium uppercase">{m.tirePositionLabel}</TableCell>
                                                <TableCell><Badge className={cn("text-[10px] h-5", badge.className)}>{badge.text}</Badge></TableCell>
                                                <TableCell className="text-right font-black">{m.averageDepth.toFixed(1)}</TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="trends">
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={handlePrintTrends} className="bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-2 shadow-md">
                            <FileDown className="h-4 w-4" />
                            Generar Reporte de Desgaste (PDF)
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(tireTrends).map(([positionId, list]) => {
                            const last = list[0];
                            const first = list[list.length - 1];
                            const wear = first.averageDepth - last.averageDepth;
                            
                            return (
                                <Card key={positionId} className="border-l-4 border-l-blue-500">
                                    <CardHeader className="p-4 pb-2">
                                        <CardTitle className="text-sm uppercase tracking-tighter">{last.tirePositionLabel}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Estado Actual</p>
                                                <p className="text-2xl font-black">{last.averageDepth.toFixed(1)} mm</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Desgaste Total</p>
                                                <p className="text-lg font-bold text-amber-600">-{wear.toFixed(1)} mm</p>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex items-center gap-1 overflow-x-auto pb-2">
                                            {list.slice(0, 10).reverse().map((m, i) => (
                                                <div key={i} className="flex flex-col items-center gap-1 shrink-0">
                                                    <div 
                                                        className="w-6 bg-primary/20 rounded-t-sm flex items-end justify-center" 
                                                        style={{ height: `${m.averageDepth * 4}px` }}
                                                    >
                                                        <span className="text-[8px] font-bold text-primary mb-1">{m.averageDepth.toFixed(0)}</span>
                                                    </div>
                                                    <span className="text-[7px] text-muted-foreground font-bold">{format(m.measuredAt.toDate(), "dd/MM")}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    </div>
  );
}
