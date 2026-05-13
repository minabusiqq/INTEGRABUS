'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Vehicle, VehicleStatus } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Truck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getVehicleDisplayName } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';
import { useMemo } from 'react';

const statusColorClasses: Record<string, string> = {
  Active: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'In Route': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  Maintenance: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  Retired: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300 dark:border-gray-700',
};

const englishStatusToSpanish: Record<string, string> = {
    'Active': 'Disponible',
    'In Route': 'En Ruta',
    'Maintenance': 'En Mantenimiento',
    'Retired': 'De Baja',
};


function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;

  return (
    <Link href={`/fleet/${vehicle.id}`} className="block">
        <Card className="transition-all hover:shadow-md hover:border-primary/50">
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <h3 className="font-semibold">{getVehicleDisplayName(vehicle)}</h3>
                    <p className="text-sm text-muted-foreground">{vehicle.licensePlate}</p>
                </div>
                <div className='flex items-center gap-4'>
                    <Badge variant="outline" className={statusColorClasses[vehicle.status]}>
                        {displayStatus}
                    </Badge>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
            </CardContent>
        </Card>
    </Link>
  );
}


function EmptyFleetState() {
    return (
        <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed bg-muted py-12">
            <div className="text-center">
                <Truck className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Tu flota está vacía</h3>
                <p className="mt-2 text-sm text-muted-foreground">Comienza agregando tu primer vehículo.</p>
                <Button asChild className="mt-6">
                    <Link href="/fleet/new">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Agregar Vehículo
                    </Link>
                </Button>
            </div>
        </div>
    )
}

function LoadingSkeleton() {
    return (
        <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div className='space-y-2'>
                             <Skeleton className="h-6 w-32" />
                             <Skeleton className="h-4 w-24" />
                        </div>
                        <Skeleton className="h-6 w-28" />
                    </div>
                </div>
            ))}
        </div>
    )
}

const spanishStatusToEnglish: Record<string, string> = {
    'Disponible': 'Active',
    'En Ruta': 'In Route',
    'En Mantenimiento': 'Maintenance',
    'De Baja': 'Retired',
};


export default function FleetPage() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get('status') as VehicleStatus | null;

  const vehiclesQuery = useMemoFirebase(
    () => {
        if (!firestore) return null;
        const baseCollection = collection(firestore, 'vehicles');
        if (statusFilter) {
            const englishStatus = spanishStatusToEnglish[statusFilter as keyof typeof spanishStatusToEnglish] || statusFilter;
            return query(baseCollection, where('status', '==', englishStatus));
        }
        return baseCollection;
    },
    [firestore, statusFilter]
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

  const pageTitle = statusFilter ? `Flota: ${statusFilter}` : "Gestión de Flota";
  const pageDescription = statusFilter ? `Listado de vehículos con estado '${statusFilter}'` : "Administra los detalles, documentos y estado de cada vehículo.";

  return (
    <PageShell
      pageTitle={pageTitle}
      description={pageDescription}
      action={
        <div className='flex items-center gap-2'>
            {statusFilter && (
                <Button asChild variant='outline'>
                    <Link href='/fleet'>Ver Todos</Link>
                </Button>
            )}
            <Button asChild>
                <Link href="/fleet/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Agregar Vehículo
                </Link>
            </Button>
        </div>
      }
    >
      {isLoading ? (
        <LoadingSkeleton />
      ) : sortedVehicles && sortedVehicles.length > 0 ? (
        <div className="space-y-4">
          {sortedVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      ) : (
        <EmptyFleetState />
      )}
    </PageShell>
  );
}
