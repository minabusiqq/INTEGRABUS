'use client';

export const dynamic = "force-dynamic";

import React, { useState, useMemo } from 'react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Search, UserCheck } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { DriverCard } from '@/components/drivers/driver-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';

export default function DriversPage() {
  const firestore = useFirestore();
  const [selectedDriverId, setSelectedDriverId] = useState<string>('none');

  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!Array.isArray(drivers) || selectedDriverId === 'none') return null;
    return drivers.find(d => String(d.id) === selectedDriverId);
  }, [drivers, selectedDriverId]);

  return (
    <PageShell
      pageTitle="Gestión de Conductores"
      description="Selecciona un trabajador para gestionar su expediente."
      action={
        <Button asChild>
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nuevo Conductor
          </Link>
        </Button>
      }
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <>
            <Card className="border-primary/20 shadow-md">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full hidden md:block text-primary">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <div className="flex-1 w-full">
                    <label className="text-xs font-bold text-muted-foreground uppercase mb-1.5 block">
                      Seleccionar Trabajador
                    </label>
                    <Select value={selectedDriverId || "none"} onValueChange={(v)=>setSelectedDriverId(String(v))}>
                      <SelectTrigger className="w-full h-12 text-lg">
                        <SelectValue placeholder="Busca por nombre..." />
                      </SelectTrigger>
                      {/* PARCHE FINAL REAL DEL SISTEMA - SELECT COMPLETO */}
                      <SelectContent> 
                        <SelectItem value="none"> Seleccione conductor </SelectItem>
                        {Array.isArray(drivers) && drivers
                          .filter((driver) => driver && driver.id)
                          .map((driver) => {
                            const id = String(driver.id || "");
                            const name = String(driver.fullName || "SIN NOMBRE");
                            const rut = String(driver.rut || "");
                            return (
                              <SelectItem key={id} value={id}>
                                {name} ({rut})
                              </SelectItem>
                            );
                          })
                        }
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="pt-4">
              {selectedDriver ? (
                <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <DriverCard driver={selectedDriver} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-muted/30">
                  <Search className="h-16 w-16 text-muted-foreground/40 mb-4" />
                  <h3 className="text-xl font-medium text-muted-foreground">Esperando selección</h3>
                  <p className="text-sm text-muted-foreground/70">Selecciona un conductor de la lista para ver su ficha completa.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
