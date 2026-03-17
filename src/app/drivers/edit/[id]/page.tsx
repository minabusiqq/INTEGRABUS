'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, useRouter, notFound } from 'next/navigation';
import type { Driver } from '@/lib/types';
import { DriverForm } from '@/components/drivers/driver-form';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function EditDriverPage() {
  const params = useParams();
  // REGLA CRITICA: Casting de ID a String
  const driverId = String(Array.isArray(params?.id) ? params.id[0] : params?.id || "");
  const firestore = useFirestore();
  const router = useRouter();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId !== "" ? doc(firestore, 'drivers', driverId) : null),
    [firestore, driverId]
  );

  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  if (isLoading) {
    return (
        <PageShell pageTitle="Cargando Formulario...">
            <div className='space-y-6'>
                <Skeleton className='h-24 w-full' />
                <Skeleton className='h-64 w-full' />
            </div>
        </PageShell>
    );
  }
  
  if (!driver) return notFound();

  return (
    <PageShell
      pageTitle={`Editar: ${driver.fullName}`}
      description="Actualiza la información del trabajador."
      secondaryAction={
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Volver</Button>
            <Button variant="outline" asChild><Link href="/"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel</Link></Button>
        </div>
      }
    >
      <DriverForm driver={driver} />
    </PageShell>
  );
}
