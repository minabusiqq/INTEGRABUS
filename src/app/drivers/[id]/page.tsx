'use client';

/**
 * 🔒 FICHA DE CONDUCTOR - BLINDAJE DE IDS V3.0
 * REGLA DE ORO: force-dynamic para evitar desfases de caché.
 */
export const dynamic = "force-dynamic";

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
import { db } from '@/lib/firebase';

export default function DriverDetailsPage() {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id || "";
  
  // 🛡️ BLINDAJE DE ID: Garantiza que el ID sea string puro antes de llamar a doc()
  const driverId = ensureStringId(rawId);
  
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId !== "" ? doc(db, 'drivers', driverId) : null),
    [firestore, driverId]
  );

  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  const handleDelete = async () => {
    if (!driverId) return;
    try {
      await deleteDoc(doc(db, "drivers", driverId));
      toast({ title: 'REGISTRO ELIMINADO' });
      router.push('/drivers');
    } catch (error) {
      toast({ variant: 'destructive', title: 'FALLO AL ELIMINAR' });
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
      pageTitle="Expediente de Personal"
      description={`Visualización de datos maestros: ${driver.fullName}`}
      secondaryAction={
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.back()} className="font-bold uppercase text-xs h-10"><ArrowLeft className="mr-2 h-4 w-4" /> Volver</Button>
            <Button variant="outline" asChild className="font-bold uppercase text-xs h-10"><Link href="/"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel</Link></Button>
        </div>
      }
    >
       <div className="px-4 sm:px-6 lg:px-8 space-y-6">
          <DriverDetails driver={driver} />
          
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t pt-6 pb-20">
            <Button asChild className="font-black uppercase tracking-widest text-[10px] h-11 px-6 shadow-md bg-blue-600">
              <Link href={`/archivo-maestro/conductores/${driver.id}`}>
                <FileArchive className="mr-2 h-4 w-4" /> EXPEDIENTE DIGITAL
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="font-bold uppercase tracking-widest text-[10px] h-11 px-6 border-2">
              <Link href={`/drivers/edit/${driver.id}`}>
                <Pencil className="mr-2 h-4 w-4" /> EDITAR DATOS
              </Link>
            </Button>

            <div className="flex-1"></div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="font-bold uppercase tracking-widest text-[10px] h-11 px-6">
                  <Trash2 className="mr-2 h-4 w-4" /> ELIMINAR
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-red-600 uppercase">¿CONFIRMAR ELIMINACIÓN?</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                    Esta acción borrará a {driver.fullName} permanentemente del sistema.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="font-bold uppercase text-xs">CANCELAR</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-red-600 text-white font-black uppercase text-xs">ELIMINAR AHORA</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
       </div>
    </PageShell>
  );
}
