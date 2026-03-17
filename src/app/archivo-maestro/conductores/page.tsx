'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Folder, Search, UserCheck, FolderOpen } from 'lucide-react';
import Link from 'next/link';
import { useState, useMemo } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function ArchivoMaestroConductoresPage() {
  const firestore = useFirestore();
  const [selectedDriverId, setSelectedDriverId] = useState<string>('none');

  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!drivers || selectedDriverId === 'none') return null;
    return drivers.find(d => d.id === selectedDriverId);
  }, [drivers, selectedDriverId]);

  return (
    <PageShell
      pageTitle="Archivo Maestro: Conductores"
      description="Selecciona un conductor para acceder a su expediente digital y administrar sus documentos."
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <Card className="border-primary/20 shadow-md">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full hidden md:block text-primary">
                    <Folder className="h-6 w-6" />
                  </div>
                  <div className="flex-1 w-full">
                    <label className="text-xs font-bold text-muted-foreground uppercase mb-1.5 block">
                      Buscar Expediente de Conductor
                    </label>
                    <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                      <SelectTrigger className="w-full h-12 text-lg">
                        <SelectValue placeholder="Busca por nombre..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">-- Seleccione un trabajador --</SelectItem>
                        {drivers?.map((driver) => (
                          <SelectItem key={driver.id} value={driver.id}>
                            {driver.fullName} ({driver.rut})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="pt-4">
              {selectedDriver ? (
                <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Link href={`/archivo-maestro/conductores/${selectedDriver.id}`} className="block">
                    <Card className="hover:shadow-xl transition-all hover:border-primary border-2">
                      <CardHeader className="flex flex-col items-center py-8 text-center">
                        <div className="bg-primary text-primary-foreground p-4 rounded-full mb-4">
                          <FolderOpen className="h-12 w-12" />
                        </div>
                        <CardTitle className="text-2xl">{selectedDriver.fullName}</CardTitle>
                        <CardDescription className="text-lg">RUT: {selectedDriver.rut}</CardDescription>
                      </CardHeader>
                      <CardContent className="px-6 pb-8 text-center">
                        <Button className="w-full h-12 text-lg">
                          Abrir Expediente Digital
                        </Button>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-muted/30">
                  <Search className="h-16 w-16 text-muted-foreground/40 mb-4" />
                  <h3 className="text-xl font-medium text-muted-foreground">Esperando selección</h3>
                  <p className="text-sm text-muted-foreground/70">Selecciona un conductor de la lista para ver su documentación.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
