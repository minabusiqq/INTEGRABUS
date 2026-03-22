
'use client';

import React, { useState, useMemo } from 'react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Search, UserCheck, Loader2, Database } from 'lucide-react';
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
import { fetchAllDrivers } from '@/lib/drivers';
import { exportDatabaseToExcel } from '@/lib/excel-export';
import { useToast } from '@/hooks/use-toast';

export default function DriversPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string>('none');
  const [isExporting, setIsExporting] = useState(false);

  // Consulta atómica blindada
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!Array.isArray(drivers) || selectedDriverId === 'none') return null;
    return drivers.find(d => String(d.id) === selectedDriverId);
  }, [drivers, selectedDriverId]);

  const handleExportBackup = async () => {
    if (!firestore) return;
    setIsExporting(true);
    try {
        const fullData = await fetchAllDrivers(firestore);
        if (fullData.length === 0) {
            toast({ variant: 'destructive', title: "Base de datos sin registros" });
            return;
        }
        exportDatabaseToExcel(fullData);
        toast({ title: "RESPALDO GENERADO", description: "El Excel contiene todos los metadatos y links digitales." });
    } catch (e) {
        console.error("Backup Fail:", e);
        toast({ variant: 'destructive', title: "Error en la exportación" });
    } finally {
        setIsExporting(false);
    }
  };

  return (
    <PageShell
      pageTitle="Expediente Digital del Personal"
      description="Gestión centralizada de conductores y descarga de auditoría documental."
      action={
        <div className="flex flex-wrap gap-2">
            <Button 
                variant="outline" 
                onClick={handleExportBackup} 
                disabled={isExporting || isLoading} 
                className="font-black border-2 border-primary/20 h-11 px-6 hover:bg-primary/5"
            >
                {isExporting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Database className="mr-2 h-4 w-4 text-blue-600" />}
                RESPALDO TOTAL EXCEL (.XLSX)
            </Button>
            <Button asChild className="font-black uppercase tracking-widest text-xs h-11 px-6 shadow-md">
                <Link href="/drivers/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Registrar Trabajador
                </Link>
            </Button>
        </div>
      }
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin h-12 w-12 text-primary" /></div>
        ) : (
          <>
            <Card className="border-primary/20 shadow-xl bg-white/80 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full hidden md:block text-primary">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <div className="flex-1 w-full">
                    <label className="text-[10px] font-black text-muted-foreground uppercase mb-1.5 block tracking-widest">
                      Buscador de Expediente Maestro
                    </label>
                    <Select value={selectedDriverId} onValueChange={(v)=>setSelectedDriverId(String(v))}>
                      <SelectTrigger className="w-full h-12 text-lg font-bold border-2 focus:ring-primary shadow-sm">
                        <SelectValue placeholder="Seleccione un trabajador..." />
                      </SelectTrigger>
                      <SelectContent> 
                        <SelectItem value="none">-- SELECCIONAR DEL LISTADO --</SelectItem>
                        {Array.isArray(drivers) && drivers.map((driver) => (
                            <SelectItem key={String(driver.id)} value={String(driver.id)}>
                                {String(driver.fullName || "S/N").toUpperCase()} ({String(driver.rut || "S/R")})
                            </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="pt-4 pb-20">
              {selectedDriver ? (
                <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <DriverCard driver={selectedDriver} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed rounded-3xl bg-muted/10">
                  <Search className="h-16 w-16 text-muted-foreground/10 mb-4" />
                  <h3 className="text-xl font-black text-muted-foreground/20 uppercase tracking-tighter italic">IntegraBus Digital Hub</h3>
                  <p className="text-xs text-muted-foreground/30 text-center mt-2 font-bold">Selecciona un expediente para visualizar documentación crítica.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
