'use client';

import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Users } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { DriverCard } from '@/components/drivers/driver-card';

function EmptyDriversState() {
  return (
    <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed bg-muted py-12">
      <div className="text-center">
        <Users className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">
          No hay conductores registrados
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Comienza agregando tu primer conductor.
        </p>
        <Button asChild className="mt-6">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Agregar Conductor
          </Link>
        </Button>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
                 <div key={i} className="flex flex-col h-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
                    <div className="flex flex-col items-center justify-center p-6 space-y-4">
                        <Skeleton className="h-24 w-24 rounded-full" />
                        <div className="space-y-2 text-center">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                    <div className="p-4 border-t">
                        <Skeleton className="h-9 w-full" />
                    </div>
                </div>
            ))}
        </div>
    )
}


export default function DriversPage() {
  const firestore = useFirestore();

  const driversQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'drivers') : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  return (
    <PageShell
      pageTitle="Gestión de Conductores"
      description="Administra la información y documentación de tus conductores."
      action={
        <div className='flex items-center gap-2'>
            <Button asChild>
                <Link href="/drivers/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Agregar Conductor
                </Link>
            </Button>
        </div>
      }
    >
      {isLoading ? (
        <LoadingSkeleton />
      ) : drivers && drivers.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {drivers.map((driver) => (
                <DriverCard key={driver.id} driver={driver} />
            ))}
        </div>
      ) : (
        <EmptyDriversState />
      )}
    </PageShell>
  );
}
