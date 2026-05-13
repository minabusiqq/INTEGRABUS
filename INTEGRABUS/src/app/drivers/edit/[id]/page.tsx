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
  const { id } = useParams();
  const driverId = Array.isArray(id) ? id[0] : id;
  const firestore = useFirestore();
  const router = useRouter();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId ? doc(firestore, 'drivers', driverId) : null),
    [firestore, driverId]
  );

  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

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
            pageTitle="Cargando Conductor..."
            description="Preparando el formulario para la edición."
            secondaryAction={secondaryActions}
        >
            <div className='space-y-6'>
                <Skeleton className='h-24 w-full' />
                <Skeleton className='h-24 w-full' />
                <Skeleton className='h-24 w-full' />
            </div>
        </PageShell>
    );
  }
  
  if (!driver) {
    return notFound();
  }

  return (
    <PageShell
      pageTitle={`Editar Conductor: ${driver.fullName}`}
      description="Modifica los datos del conductor y guarda los cambios."
      secondaryAction={secondaryActions}
    >
      <DriverForm driver={driver} />
    </PageShell>
  );
}
