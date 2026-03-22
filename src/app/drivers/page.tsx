'use client';

import React, { useState, useMemo } from 'react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Search, UserCheck, Download, Loader2 } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { DriverCard } from '@/components/drivers/driver-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { exportAllDrivers } from '@/lib/drivers';
import { useToast } from '@/hooks/use-toast';

export default function DriversPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string>('none');
  const [isExporting, setIsExporting] = useState(false);

  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!Array.isArray(drivers) || selectedDriverId === 'none') return null;
    return drivers.find(d => String(d.id) === selectedDriverId);
  }, [drivers, selectedDriverId]);

  const handleBackup = async () => {
    if (!firestore) return;
    setIsExporting(true);
    try {
        const data = await exportAllDrivers(firestore);
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `respaldo_conductores_integrabus_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Respaldo generado con éxito", description: "El archivo JSON ha sido descargado." });
    } catch (e) {
        toast({ variant: 'destructive', title: "Error al generar respaldo" });
    } finally {
        setIsExporting(false);
    }
  };

  return (
    <PageShell
      pageTitle="Gestión de Conductores"
      description="Selecciona un trabajador para gestionar su expediente digital."
      action={
        <div className="flex gap-2">
            <Button variant="outline" onClick={handleBackup} disabled={isExporting}>
                {isExporting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Download className="mr-2 h-4 w-4" />}
                Exportar Respaldo
            </Button>
            <Button asChild>
                <Link href="/drivers/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Nuevo Conductor
                </Link>
            </Button>
        </div>
      }
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-12 w-full bg-muted animate-pulse rounded-md" />
            <div className="h-64 w-full bg-muted animate-pulse rounded-md" />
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
                    <label className="text-xs font-bold text-muted-foreground uppercase mb-1.5 block tracking-widest">
                      Seleccionar Trabajador
                    </label>
                    <Select value={selectedDriverId || "none"} onValueChange={(v)=>setSelectedDriverId(String(v))}>
                      <SelectTrigger className="w-full h-12 text-lg font-bold">
                        <SelectValue placeholder="Busca por nombre..." />
                      </SelectTrigger>
                      <SelectContent> 
                        <SelectItem value="none">-- Seleccione conductor --</SelectItem>
                        {Array.isArray(drivers) && drivers
                          .filter((driver) => driver && driver.id)
                          .map((driver) => (
                              <SelectItem key={String(driver.id)} value={String(driver.id)}>
                                {String(driver.fullName || "SIN NOMBRE")} ({String(driver.rut || "")})
                              </SelectItem>
                            ))
                        }
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="pt-4">
              {selectedDriver ? (
                <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
                  <DriverCard driver={selectedDriver} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-muted/30">
                  <Search className="h-16 w-16 text-muted-foreground/40 mb-4" />
                  <h3 className="text-xl font-medium text-muted-foreground uppercase tracking-tighter">Esperando selección</h3>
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
