'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, notFound, useRouter } from 'next/navigation';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { DriverForm } from '@/components/drivers/driver-form';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { safeId } from '@/lib/safeId';

export default function EditDriverPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id || "";
  const driverId = safeId(rawId);
  const firestore = useFirestore();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId !== "" ? doc(firestore, 'drivers', safeId(driverId)) : null),
    [firestore, driverId]
  );
  
  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin h-12 w-12 text-primary" /></div>;
  if (!driver) return notFound();

  return (
    <PageShell
      pageTitle={`Editar: ${driver.fullName}`}
      description="Actualización blindada de datos maestros."
      secondaryAction={
        <Button variant="outline" onClick={() => router.back()} className="font-bold">
          <ArrowLeft className="mr-2 h-4 w-4" /> VOLVER
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto px-4">
        <DriverForm driver={driver} />
      </div>
    </PageShell>
  );
}
