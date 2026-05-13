'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Vehicle } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Truck } from 'lucide-react';
import Link from 'next/link';
import { getVehicleDisplayName } from '@/lib/utils';
import { useMemo } from 'react';

function LoadingSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[...Array(8)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="flex-row items-center gap-4 space-y-0">
            <Skeleton className="h-10 w-10" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-20" />
            </div>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

export default function ArchivoMaestroVehiculosPage() {
  const firestore = useFirestore();
  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'vehicles') : null),
    [firestore]
  );
  const { data: vehicles, isLoading } = useCollection<Vehicle>(vehiclesQuery);

  const sortedVehicles = useMemo(() => {
    if (!vehicles) return [];
    const order = ['B101', 'B102', 'B103', 'B104', 'B105', 'M101', 'M102'];
    return [...vehicles].sort((a, b) => {
      const indexA = order.indexOf(a.busNumber);
      const indexB = order.indexOf(b.busNumber);
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.busNumber.localeCompare(b.busNumber, undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [vehicles]);

  return (
    <PageShell
      pageTitle="Archivo Maestro: Flota"
      description="Selecciona un vehículo para ver y administrar sus documentos."
    >
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sortedVehicles?.map((vehicle) => (
            <Link key={vehicle.id} href={`/archivo-maestro/vehiculos/${vehicle.id}`} className="block">
              <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                <CardHeader className="flex-row items-center gap-4">
                  <Truck className="h-10 w-10 text-primary" />
                  <div>
                    <CardTitle className="text-base">{getVehicleDisplayName(vehicle)}</CardTitle>
                    <CardDescription>{vehicle.licensePlate}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
