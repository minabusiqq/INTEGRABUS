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
} from '../ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Skeleton } from '../ui/skeleton';
import { History, Printer } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { generatePrintableMeasurementReportHTML } from './printable-measurement-report';
import { Button } from '../ui/button';
import { useSettings } from '@/firebase/settings-provider';

interface MeasurementHistoryProps {
  vehicle: Vehicle;
}

function LoadingSkeleton() {
    return (
        <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </div>
            ))}
        </div>
    )
}

export function MeasurementHistory({ vehicle }: MeasurementHistoryProps) {
  const firestore = useFirestore();
  const { minabusLogoUrl } = useSettings();
  
  const handlePrint = () => {
    if (!vehicle || !measurements) return;
    const htmlContent = generatePrintableMeasurementReportHTML({ vehicle, measurements, minabusLogoUrl });
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        setTimeout(() => {
            printWindow.print();
        }, 500);
    } else {
        alert('Por favor, permite ventanas emergentes para poder imprimir el reporte.');
    }
  };

  const measurementsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, `vehicles/${vehicle.id}/tireMeasurements`),
            orderBy('measuredAt', 'desc'),
            limit(20)
          )
        : null,
    [firestore, vehicle.id]
  );

  const {
    data: measurements,
    isLoading,
    error,
  } = useCollection<TireMeasurement>(measurementsQuery);
  
  const formatDateSafe = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return 'Fecha inválida';
    try {
        return format(timestamp.toDate(), "dd MMM yyyy, HH:mm", { locale: es });
    } catch (e) {
        // Fallback for cases where it might be a string date from older data
        try {
            return format(new Date(timestamp), "dd MMM yyyy, HH:mm", { locale: es });
        } catch {
            return 'Fecha inválida';
        }
    }
  };

  return (
    <Card>
        <CardHeader className='sm:flex-row sm:items-center sm:justify-between'>
        <div>
            <CardTitle className='flex items-center gap-2'>
                <History className="h-5 w-5" />
                Historial de Mediciones Recientes
            </CardTitle>
            <CardDescription>
                Últimas 20 mediciones registradas para este vehículo.
            </CardDescription>
        </div>
        {measurements && measurements.length > 0 && (
            <Button onClick={handlePrint} variant="outline">
                <Printer className="mr-2 h-4 w-4" />
                Imprimir Informe
            </Button>
        )}
        </CardHeader>
        <CardContent>
        {isLoading ? <LoadingSkeleton /> : 
        error ? <p className="text-destructive">Error al cargar mediciones.</p> :
        !measurements || measurements.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No hay mediciones registradas.</p>
        ) : (
        <div className='overflow-x-auto'>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Neumático</TableHead>
                    <TableHead>Profundidad Media</TableHead>
                    <TableHead>Marca</TableHead>
                    <TableHead>Kilometraje</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {measurements.map(m => (
                    <TableRow key={m.id}>
                        <TableCell className='whitespace-nowrap'>
                           {formatDateSafe(m.measuredAt)}
                        </TableCell>
                        <TableCell>{m.tirePositionLabel}</TableCell>
                        <TableCell>{m.averageDepth.toFixed(1)} mm</TableCell>
                        <TableCell>{m.brand}</TableCell>
                        <TableCell className='whitespace-nowrap'>{m.vehicleMileage.toLocaleString('es-CL')} km</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        </div>
        )}
        </CardContent>
    </Card>
  );
}
