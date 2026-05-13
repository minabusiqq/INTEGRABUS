'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useParams, useRouter, notFound } from 'next/navigation';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Pencil, ArrowLeft, LayoutDashboard, FileArchive, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DriverDetails } from '@/components/drivers/driver-details';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


function LoadingSkeleton() {
  return (
    <PageShell pageTitle="Cargando Conductor..." description="Por favor espera...">
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </PageShell>
  );
}

export default function DriverDetailsPage() {
  const { id } = useParams();
  const driverId = Array.isArray(id) ? id[0] : id;
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId ? doc(firestore, 'drivers', driverId) : null),
    [firestore, driverId]
  );

  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  const handleDelete = async () => {
    if (!firestore || !driverId) return;
    try {
      await deleteDoc(doc(firestore, 'drivers', driverId));
      toast({
        title: 'Conductor Eliminado',
        description: `El conductor ${driver?.fullName} ha sido eliminado del sistema.`,
      });
      router.push('/drivers');
    } catch (error) {
      console.error('Error al eliminar conductor:', error);
      toast({
        variant: 'destructive',
        title: 'Error al eliminar',
        description: 'No se pudo eliminar el conductor. Inténtalo de nuevo.',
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
    return <LoadingSkeleton />;
  }

  if (!driver) {
    return notFound();
  }

  return (
    <PageShell
      pageTitle="Detalles del Conductor"
      description={`Ficha con la información clave de ${driver.fullName}.`}
      secondaryAction={secondaryActions}
    >
       <DriverDetails driver={driver} />
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t pt-6">
          <Button asChild>
            <Link href={`/archivo-maestro/conductores/${driver.id}`}>
              <FileArchive className="mr-2 h-4 w-4" />
              Archivo Maestro
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/drivers/edit/${driver.id}`}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar Datos
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar Conductor
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Esto eliminará
                  permanentemente al conductor{' '}
                  <span className="font-bold">{driver.fullName}</span> del
                  sistema.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                  Sí, eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
    </PageShell>
  );
}
