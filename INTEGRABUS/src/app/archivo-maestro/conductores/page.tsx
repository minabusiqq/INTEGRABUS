'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Folder } from 'lucide-react';
import Link from 'next/link';

function LoadingSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[...Array(8)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="flex-row items-center gap-4 space-y-0">
            <Skeleton className="h-10 w-10" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-20" />
            </div>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

export default function ArchivoMaestroConductoresPage() {
  const firestore = useFirestore();
  const driversQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'drivers') : null),
    [firestore]
  );
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  return (
    <PageShell
      pageTitle="Archivo Maestro: Conductores"
      description="Selecciona un conductor para ver y administrar sus documentos."
    >
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {drivers?.map((driver) => (
            <Link key={driver.id} href={`/archivo-maestro/conductores/${driver.id}`} className="block">
              <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                <CardHeader className="flex-row items-center gap-4">
                  <Folder className="h-10 w-10 text-primary" />
                  <div>
                    <CardTitle className="text-base">{driver.fullName}</CardTitle>
                    <CardDescription>{driver.rut}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
