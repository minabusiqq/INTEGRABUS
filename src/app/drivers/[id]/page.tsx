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
import { ensureStringId } from '@/lib/firestoreId';

export default function DriverDetailsPage() {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id || "";
  
  // 🛡️ BLINDAJE DE ID: Garantiza que el ID de la URL sea string puro
  const driverId = rawId ? ensureStringId(rawId) : "";
  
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
      // Blindaje de ID en la operación de borrado físico
      const safeIdToDelete = ensureStringId(driverId);
      await deleteDoc(doc(firestore, "drivers", safeIdToDelete));
      toast({ title: 'REGISTRO ELIMINADO CORRECTAMENTE' });
      router.push('/drivers');
    } catch (error) {
      console.error("Error al borrar:", error);
      toast({ variant: 'destructive', title: 'FALLO AL ELIMINAR REGISTRO' });
    }
  };

  if (isLoading) {
    return (
      <PageShell pageTitle="Cargando expediente...">
        <div className="space-y-6 px-4">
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
      description={`Visualización maestra de ${driver.fullName}`}
      secondaryAction={
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Volver</Button>
            <Button variant="outline" asChild><Link href="/"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel</Link></Button>
        </div>
      }
    >
       <div className="px-4 sm:px-6 lg:px-8 space-y-6">
          <DriverDetails driver={driver} />
          
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t pt-6 pb-20">
            <Button asChild className="font-black uppercase tracking-widest text-xs h-11 px-6 shadow-md">
              <Link href={`/archivo-maestro/conductores/${driver.id}`}>
                <FileArchive className="mr-2 h-4 w-4" /> Archivo Maestro Digital
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="font-bold uppercase tracking-widest text-xs h-11 px-6 border-2">
              <Link href={`/drivers/edit/${driver.id}`}>
                <Pencil className="mr-2 h-4 w-4" /> Editar Datos
              </Link>
            </Button>

            <div className="flex-1"></div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="font-bold uppercase tracking-widest text-xs h-11 px-6 shadow-sm hover:scale-105 transition-transform">
                  <Trash2 className="mr-2 h-4 w-4" /> Eliminar Registro
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-red-600 uppercase">¿Confirmar eliminación definitiva?</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                    Esta acción borrará a {driver.fullName} de la base de datos (default) permanentemente.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="font-bold uppercase text-xs">Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-red-600 text-white font-black uppercase text-xs">Eliminar Ahora</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
       </div>
    </PageShell>
  );
}
