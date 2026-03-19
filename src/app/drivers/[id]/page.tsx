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
import { safeId } from '@/lib/firestore-id';

export default function DriverDetailsPage() {
  const params = useParams();
  // NORMALIZACIÓN SEGURA DE ID
  const driverId = safeId(Array.isArray(params?.id) ? params.id[0] : params?.id);
  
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
      await deleteDoc(doc(firestore, "drivers", driverId));
      toast({ title: 'CONDUCTOR ELIMINADO' });
      router.push('/drivers');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al eliminar' });
    }
  };

  if (isLoading) {
    return (
      <PageShell pageTitle="Cargando expediente...">
        <div className="space-y-6">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </PageShell>
    );
  }

  if (!driver) return notFound();

  return (
    <PageShell
      pageTitle="Expediente del Conductor"
      description={`Visualización de datos maestros para ${driver.fullName}`}
      secondaryAction={
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Volver</Button>
            <Button variant="outline" asChild><Link href="/"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel</Link></Button>
        </div>
      }
    >
       <DriverDetails driver={driver} />
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t pt-6">
          <Button asChild className="font-black uppercase tracking-widest text-xs h-11 px-6 shadow-md">
            <Link href={`/archivo-maestro/conductores/${driver.id}`}>
              <FileArchive className="mr-2 h-4 w-4" /> Archivo Maestro Digital
            </Link>
          </Button>
          <Button asChild variant="outline" className="font-bold uppercase tracking-widest text-xs h-11 px-6 border-2">
            <Link href={`/drivers/edit/${driver.id}`}>
              <Pencil className="mr-2 h-4 w-4" /> Editar Información
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="font-bold uppercase tracking-widest text-xs h-11 px-6"><Trash2 className="mr-2 h-4 w-4" /> Eliminar</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-black text-red-600 uppercase">¿Confirmas la eliminación?</AlertDialogTitle>
                <AlertDialogDescription className="font-medium">Esta acción es irreversible y eliminará todo el historial de {driver.fullName} del sistema IntegraBus.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-bold uppercase text-xs">Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-red-600 text-white font-black uppercase text-xs">Confirmar Eliminación</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
    </PageShell>
  );
}
