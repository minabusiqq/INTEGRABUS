'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import type { Vehicle } from '@/lib/types';
import { VehicleForm } from '@/components/vehicles/vehicle-form';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { getVehicleDisplayName } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function EditVehiclePage() {
  const { id } = useParams();
  const vehicleId = Array.isArray(id) ? id[0] : id;
  const firestore = useFirestore();
  const router = useRouter();

  const vehicleDocRef = useMemoFirebase(
    () => (firestore && vehicleId ? doc(firestore, 'vehicles', vehicleId) : null),
    [firestore, vehicleId]
  );
  
  const { data: vehicle, isLoading } = useDoc<Vehicle>(vehicleDocRef);

  const secondaryActions = (
    <div className='flex items-center gap-2'>
        <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver Atrás
        </Button>
        <Button variant="outline" asChild>
            <Link href="/">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Volver al Panel
            </Link>
        </Button>
    </div>
  );

  if (isLoading) {
    return (
      <PageShell
        pageTitle="Cargando Vehículo..."
        description="Preparando el formulario de edición."
        secondaryAction={secondaryActions}
      >
        <div className="space-y-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
        </div>
      </PageShell>
    );
  }

  if (!vehicle) {
      return (
          <PageShell
            pageTitle="Vehículo no Encontrado"
            description="El vehículo que intentas editar no existe."
            secondaryAction={secondaryActions}
            />
      )
  }

  return (
    <PageShell
      pageTitle="Editar Vehículo"
      description={`Actualiza los datos para el ${getVehicleDisplayName(vehicle)} (${vehicle.licensePlate})`}
      secondaryAction={secondaryActions}
    >
      <VehicleForm vehicle={vehicle} />
    </PageShell>
  );
}
