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

export default function DriverDetailsPage() {
  const params = useParams();
  // SAFE ID NORMALIZATION
  const driverId = String(Array.isArray(params?.id) ? params.id[0] : params?.id || "");
  
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId !== "" ? doc(firestore, 'drivers', driverId) : null),
    [firestore, driverId]
  );

  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  const handleDelete = async () => {
    if (!firestore || !driverId) return;
    try {
      // Strictly follows the safe pattern for Delete
      const driverDoc = doc(firestore, "drivers", String(driverId));
      await deleteDoc(driverDoc);
      
      toast({ title: 'Conductor Eliminado' });
      router.push('/drivers');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al eliminar' });
    }
  };

  if (isLoading) {
    return (
      <PageShell pageTitle="Cargando...">
        <div className="space-y-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageShell>
    );
  }

  if (!driver) return notFound();

  return (
    <PageShell
      pageTitle="Detalles del Conductor"
      description={`Gestión del expediente de ${driver.fullName}`}
      secondaryAction={
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Volver</Button>
            <Button variant="outline" asChild><Link href="/"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel</Link></Button>
        </div>
      }
    >
       <DriverDetails driver={driver} />
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t pt-6">
          <Button asChild>
            <Link href={`/archivo-maestro/conductores/${driver.id}`}>
              <FileArchive className="mr-2 h-4 w-4" /> Archivo Maestro
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/drivers/edit/${driver.id}`}>
              <Pencil className="mr-2 h-4 w-4" /> Editar Datos
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" /> Eliminar</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Confirmas la eliminación?</AlertDialogTitle>
                <AlertDialogDescription>Esta acción eliminará permanentemente a {driver.fullName} del sistema.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white">Eliminar</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
    </PageShell>
  );
}
