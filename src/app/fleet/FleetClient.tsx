"use client";

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import type { Vehicle, VehicleStatus } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Truck, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getVehicleDisplayName } from '@/lib/utils';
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

const spanishStatusToEnglish: Record<string, string> = {
    'Disponible': 'Active',
    'En Ruta': 'In Route',
    'En Mantenimiento': 'Maintenance',
    'De Baja': 'Retired',
};

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;

  return (
    <Link href={`/fleet/${vehicle.id}`} className="block">
        <Card className="transition-all hover:shadow-md hover:border-primary/50">
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <h3 className="font-semibold">{getVehicleDisplayName(vehicle)}</h3>
                    <p className="text-sm text-muted-foreground">{String(vehicle.licensePlate)}</p>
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

export default function FleetClient() {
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
        return query(baseCollection, orderBy('busNumber'));
    },
    [firestore, statusFilter]
  );
  
  const { data: vehicles, isLoading } = useCollection<Vehicle>(vehiclesQuery);

  const sortedVehicles = useMemo(() => {
    if (!vehicles) return [];
    const order = ['B101', 'B102', 'B103', 'B104', 'B105', 'M101', 'M102'];
    return [...vehicles].sort((a, b) => {
      const indexA = order.indexOf(String(a.busNumber));
      const indexB = order.indexOf(String(b.busNumber));
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return String(a.busNumber).localeCompare(String(b.busNumber), undefined, { numeric: true });
    });
  }, [vehicles]);

  const pageTitle = statusFilter ? `Flota: ${statusFilter}` : "Gestión de Flota";

  return (
    <PageShell
      pageTitle={pageTitle}
      description="Administra los detalles, documentos y estado de cada vehículo."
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
      <div className="space-y-4 px-4 sm:px-6 lg:px-8">
        {isLoading ? (
            <div className="space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
            </div>
        ) : sortedVehicles.length > 0 ? (
            sortedVehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)
        ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg">
                <Truck className="h-12 w-12 text-muted-foreground mb-4" />
                <p>No hay vehículos registrados.</p>
            </div>
        )}
      </div>
    </PageShell>
  );
}
