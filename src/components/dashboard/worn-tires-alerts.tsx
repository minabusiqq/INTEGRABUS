'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Vehicle, TireMeasurement } from '@/lib/types';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, ShieldCheck, Wrench } from 'lucide-react';
import Link from 'next/link';

interface WornTiresAlertsProps {
  vehicles: Vehicle[];
}

interface TireAlert {
  vehicleId: string;
  busNumber: string;
  licensePlate: string;
  tirePositionLabel: string;
  averageDepth: number;
}

const fetchLastMeasurement = async (db: any, vehicleId: string): Promise<TireMeasurement[] | null> => {
    const measurementsRef = collection(db, `vehicles/${vehicleId}/tireMeasurements`);
    const q = query(measurementsRef, orderBy('measuredAt', 'desc'), limit(6)); // Fetch last set of measurements
    const snapshot = await db.getDocs(q);
    if (snapshot.empty) return null;
    return snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() } as TireMeasurement));
};

export function WornTiresAlerts({ vehicles }: WornTiresAlertsProps) {
  const [alerts, setAlerts] = useState<TireAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    const getAlerts = async () => {
      if (!firestore || vehicles.length === 0) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      const allAlerts: TireAlert[] = [];

      for (const vehicle of vehicles) {
        const q = query(
          collection(firestore, `vehicles/${vehicle.id}/tireMeasurements`),
          orderBy('measuredAt', 'desc'),
          limit(vehicle.vehicleType === 'Bus' ? 6 : 4) // Get the last full set
        );
        const snapshot = await getDocs(q);
        
        if (!snapshot.empty) {
          snapshot.docs.forEach(doc => {
            const measurement = doc.data() as TireMeasurement;
            if (measurement.averageDepth <= 6.9) {
              allAlerts.push({
                vehicleId: vehicle.id,
                busNumber: vehicle.busNumber,
                licensePlate: vehicle.licensePlate,
                tirePositionLabel: measurement.tirePositionLabel,
                averageDepth: measurement.averageDepth,
              });
            }
          });
        }
      }
      
      allAlerts.sort((a, b) => a.averageDepth - b.averageDepth);
      setAlerts(allAlerts);
      setLoading(false);
    };

    getAlerts();
  }, [firestore, vehicles]);

  if (loading) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Skeleton className="h-5 w-5" />
            <Skeleton className="h-5 w-48" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
        <Card className="border-green-500/50 bg-green-500/5 w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <ShieldCheck className="h-5 w-5" />
              Neumáticos en Buen Estado
            </CardTitle>
            <CardDescription>
              Todos los neumáticos registrados están por sobre el umbral de alerta.
            </CardDescription>
          </CardHeader>
        </Card>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="border-red-500/50 bg-red-500/5 cursor-pointer hover:bg-red-500/10 transition-colors w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              {alerts.length} Neumático(s) en Estado Crítico
            </CardTitle>
            <CardDescription>
              Hay neumáticos que requieren atención inmediata. Haz clic para ver detalles.
            </CardDescription>
          </CardHeader>
           <CardContent className="space-y-2 text-sm">
                 <p className="font-semibold">Vehículo con Neumático más Crítico:</p>
                <div className='flex items-center gap-2 text-muted-foreground'>
                     <Wrench className="h-4 w-4 text-red-500" />
                     <span>Bus {alerts[0].busNumber} - {alerts[0].tirePositionLabel} ({alerts[0].averageDepth.toFixed(1)} mm)</span>
                </div>
            </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Resumen de Neumáticos en Estado Crítico</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bus</TableHead>
                <TableHead>Patente</TableHead>
                <TableHead>Posición del Neumático</TableHead>
                <TableHead className="text-right">Profundidad Media</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts.map((alert, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                        <Link href={`/tires?vehicle=${alert.vehicleId}`} className="text-primary hover:underline">
                            {alert.busNumber}
                        </Link>
                    </TableCell>
                    <TableCell>{alert.licensePlate}</TableCell>
                    <TableCell className="capitalize">{alert.tirePositionLabel}</TableCell>
                    <TableCell className="text-right font-bold text-destructive">
                      {alert.averageDepth.toFixed(1)} mm
                    </TableCell>
                  </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
