'use client';

import React, { useState, useMemo } from 'react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Search, UserCheck, FileDown, Loader2, Database } from 'lucide-react';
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

  // Consulta blindada
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!Array.isArray(drivers) || selectedDriverId === 'none') return null;
    return drivers.find(d => String(d.id) === selectedDriverId);
  }, [drivers, selectedDriverId]);

  const handleExportFullBackup = async () => {
    if (!firestore) return;
    setIsExporting(true);
    try {
        const fullData = await fetchAllDrivers(firestore);
        if (fullData.length === 0) {
            toast({ variant: 'destructive', title: "Base de datos vacía" });
            return;
        }
        exportDatabaseToExcel(fullData);
        toast({ title: "RESPALDO GENERADO", description: "El Excel incluye links a todos los documentos." });
    } catch (e) {
        console.error("Backup Error:", e);
        toast({ variant: 'destructive', title: "Fallo al generar respaldo" });
    } finally {
        setIsExporting(false);
    }
  };

  return (
    <PageShell
      pageTitle="Expediente de Personal"
      description="Gestión centralizada de conductores y descarga de documentación digital."
      action={
        <div className="flex flex-wrap gap-2">
            <Button 
                variant="outline" 
                onClick={handleExportFullBackup} 
                disabled={isExporting} 
                className="font-black border-2 border-primary/20 h-11 px-6 hover:bg-primary/5"
            >
                {isExporting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Database className="mr-2 h-4 w-4 text-blue-600" />}
                DESCARGAR RESPALDO TOTAL (.XLSX)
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
            <Card className="border-primary/20 shadow-lg bg-white/50 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full hidden md:block text-primary">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <div className="flex-1 w-full">
                    <label className="text-[10px] font-black text-muted-foreground uppercase mb-1.5 block tracking-widest">
                      Buscador de Expediente Digital
                    </label>
                    <Select value={selectedDriverId || "none"} onValueChange={(v)=>setSelectedDriverId(String(v))}>
                      <SelectTrigger className="w-full h-12 text-lg font-bold border-2 focus:ring-primary">
                        <SelectValue placeholder="Seleccione un nombre..." />
                      </SelectTrigger>
                      <SelectContent> 
                        <SelectItem value="none">-- SELECCIONAR DEL LISTADO --</SelectItem>
                        {Array.isArray(drivers) && drivers.map((driver) => (
                            <SelectItem key={String(driver.id)} value={String(driver.id)}>
                                {String(driver.fullName || "SIN NOMBRE").toUpperCase()} ({String(driver.rut || "")})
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
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-2xl bg-muted/20">
                  <Search className="h-16 w-16 text-muted-foreground/10 mb-4" />
                  <h3 className="text-xl font-black text-muted-foreground/30 uppercase tracking-tighter italic">IntegraBus Digital Archive</h3>
                  <p className="text-xs text-muted-foreground/40 text-center mt-2">Selecciona un trabajador para acceder a su documentación completa.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
