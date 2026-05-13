'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useParams, useRouter, notFound } from 'next/navigation';
import type { Vehicle } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { VehicleClientPage } from '@/components/vehicles/vehicle-client-page';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getVehicleDisplayName } from '@/lib/utils';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const vehicleId = Array.isArray(id) ? id[0] : id;
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const vehicleDocRef = useMemoFirebase(
    () => (firestore && vehicleId ? doc(firestore, 'vehicles', vehicleId) : null),
    [firestore, vehicleId]
  );
  
  const { data: vehicle, isLoading } = useDoc<Vehicle>(vehicleDocRef);

  const handleDelete = async () => {
    if (!firestore || !vehicleId) return;
    try {
      await deleteDoc(doc(firestore, 'vehicles', vehicleId));
      toast({
        title: 'Vehículo Eliminado',
        description: `El vehículo con patente ${vehicle?.licensePlate} ha sido eliminado.`,
      });
      router.push('/fleet');
      router.refresh();
    } catch (error) {
      console.error('Error eliminando vehículo:', error);
      toast({
        variant: 'destructive',
        title: 'Error al eliminar',
        description: 'No se pudo eliminar el vehículo. Inténtalo de nuevo.',
      });
    }
  };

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
        <PageShell pageTitle="Cargando Vehículo..." secondaryAction={secondaryActions}>
            <div className="space-y-4">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-64 w-full" />
            </div>
        </PageShell>
    );
  }

  if (!vehicle) {
    return <PageShell pageTitle="Vehículo no Encontrado" description="No se pudo encontrar el vehículo solicitado." secondaryAction={secondaryActions} />;
  }

  return (
      <PageShell 
        pageTitle={getVehicleDisplayName(vehicle)}
        description={`Detalles para la patente ${vehicle.licensePlate}`}
        secondaryAction={secondaryActions}
      >
        <VehicleClientPage vehicle={vehicle} onDelete={handleDelete} />
      </PageShell>
  );
}
