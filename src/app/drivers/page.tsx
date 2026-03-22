'use client';

import React, { useState, useMemo } from 'react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Search, UserCheck, FileDown, Loader2 } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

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

  /**
   * EXPORTACIÓN PROFESIONAL A EXCEL
   */
  const handleExportExcel = async () => {
    if (!firestore) return;
    setIsExporting(true);
    try {
        const rawData = await fetchAllDrivers(firestore);
        
        // Formatear datos para el Excel
        const excelData = rawData.map(d => ({
            'NOMBRE COMPLETO': String(d.fullName || '').toUpperCase(),
            'RUT': String(d.rut || '').toUpperCase(),
            'EMAIL': d.email || 'N/A',
            'TELÉFONO': d.phone || 'N/A',
            'ESTADO': d.status || 'N/A',
            'NACIONALIDAD': d.nationality || 'N/A',
            'SEXO': d.sex || 'N/A',
            'FECHA NACIMIENTO': d.birthDate || 'N/A',
            'DIRECCIÓN': d.address || 'N/A'
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Conductores");

        // Estilo básico de columnas
        const colWidths = [
            { wch: 40 }, // Nombre
            { wch: 15 }, // RUT
            { wch: 25 }, // Email
            { wch: 15 }, // Telefono
            { wch: 20 }, // Estado
            { wch: 15 }, // Nacionalidad
            { wch: 15 }, // Sexo
            { wch: 15 }, // Fecha
            { wch: 40 }  // Direccion
        ];
        worksheet['!cols'] = colWidths;

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        
        saveAs(dataBlob, `maestro_conductores_integrabus_${format(new Date(), 'dd-MM-yyyy')}.xlsx`);
        
        toast({ title: "Excel generado correctamente", description: "El archivo se ha descargado en tu equipo." });
    } catch (e) {
        console.error("Excel Error:", e);
        toast({ variant: 'destructive', title: "Fallo en la exportación" });
    } finally {
        setIsExporting(false);
    }
  };

  return (
    <PageShell
      pageTitle="Gestión de Conductores"
      description="Selecciona un trabajador para gestionar su expediente digital o exporta la base de datos."
      action={
        <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportExcel} disabled={isExporting} className="font-bold border-2">
                {isExporting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <FileDown className="mr-2 h-4 w-4 text-green-600" />}
                Descargar Excel
            </Button>
            <Button asChild className="font-black uppercase tracking-tighter">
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
          <div className="flex justify-center py-20"><Loader2 className="animate-spin h-12 w-12 text-primary" /></div>
        ) : (
          <>
            <Card className="border-primary/20 shadow-md">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full hidden md:block text-primary">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <div className="flex-1 w-full">
                    <label className="text-[10px] font-black text-muted-foreground uppercase mb-1.5 block tracking-widest">
                      Seleccionar Trabajador Registrado
                    </label>
                    <Select value={selectedDriverId || "none"} onValueChange={(v)=>setSelectedDriverId(String(v))}>
                      <SelectTrigger className="w-full h-12 text-lg font-bold border-2">
                        <SelectValue placeholder="Busca por nombre..." />
                      </SelectTrigger>
                      <SelectContent> 
                        <SelectItem value="none">-- SELECCIONE UN CONDUCTOR --</SelectItem>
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
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-muted/30">
                  <Search className="h-16 w-16 text-muted-foreground/20 mb-4" />
                  <h3 className="text-xl font-black text-muted-foreground/40 uppercase tracking-tighter">Módulo de Conductores</h3>
                  <p className="text-sm text-muted-foreground/50">Selecciona un trabajador de la lista superior para ver su información.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
