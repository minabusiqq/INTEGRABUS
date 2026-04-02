'use client';

/**
 * 🚀 VISTA CONDUCTORES PROFESIONAL V3.0
 * Implementa LISTA DESPLEGABLE (Select) para optimizar espacio.
 * Forzado dinámico para garantizar sincronización Published/Dev.
 */

export const dynamic = "force-dynamic";

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  Loader2, 
  User, 
  Search,
  ArrowRight,
  FileArchive
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useState, useMemo } from 'react';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { DriverDetails } from '@/components/drivers/driver-details';

export default function DriversPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    return drivers?.find(d => d.id === selectedDriverId) || null;
  }, [drivers, selectedDriverId]);

  const handleDelete = async () => {
    if (!firestore || !selectedDriverId) return;
    try {
      await deleteDoc(doc(firestore, "drivers", selectedDriverId));
      toast({ title: 'CONDUCTOR ELIMINADO' });
      setSelectedDriverId(null);
    } catch (e) {
      toast({ variant: 'destructive', title: 'ERROR AL ELIMINAR' });
    }
  };

  return (
    <PageShell
      pageTitle="Gestión de Personal"
      description="Selecciona un conductor para ver su expediente completo."
      action={
        <Button asChild className="font-black uppercase text-[10px] h-10 px-6 shadow-lg bg-primary text-white">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" /> REGISTRAR NUEVO
          </Link>
        </Button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 space-y-6 pb-20">
        {/* BUSCADOR DESPLEGABLE */}
        <Card className="shadow-lg border-primary/10 overflow-hidden">
          <CardHeader className="bg-slate-50/50 p-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Search className="h-3 w-3" /> BUSCADOR MAESTRO DE CONDUCTORES
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Loader2 className="animate-spin h-5 w-5 text-primary" />
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Sincronizando base de datos...</span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4">
                <Select onValueChange={setSelectedDriverId} value={selectedDriverId || ''}>
                  <SelectTrigger className="h-12 text-sm font-bold uppercase border-2 focus:ring-primary flex-1">
                    <SelectValue placeholder="SELECCIONAR CONDUCTOR DE LA LISTA..." />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers?.map((driver) => (
                      <SelectItem key={driver.id} value={driver.id} className="font-bold uppercase text-xs">
                        {driver.fullName} - {driver.rut}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!selectedDriverId && (
                  <div className="flex items-center justify-center px-4 bg-muted/20 rounded-lg border border-dashed border-muted-foreground/30">
                    <p className="text-[9px] font-black text-muted-foreground uppercase text-center">Selecciona uno para activar la gestión</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* FICHA DE GESTIÓN DEL CONDUCTOR SELECCIONADO */}
        {selectedDriver ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <DriverDetails driver={selectedDriver} />
            
            <div className="mt-6 flex flex-wrap items-center gap-3 p-6 bg-white rounded-xl border shadow-xl">
              <Button asChild className="h-11 px-6 font-black uppercase text-xs tracking-widest shadow-md">
                <Link href={`/archivo-maestro/conductores/${selectedDriver.id}`}>
                  <FileArchive className="mr-2 h-4 w-4" /> ARCHIVO MAESTRO
                </Link>
              </Button>
              
              <Button variant="outline" asChild className="h-11 px-6 font-bold uppercase text-xs tracking-widest border-2">
                <Link href={`/drivers/edit/${selectedDriver.id}`}>
                  <Pencil className="mr-2 h-4 w-4" /> EDITAR DATOS
                </Link>
              </Button>

              <div className="flex-1"></div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="h-11 px-6 font-black uppercase text-xs tracking-widest">
                    <Trash2 className="mr-2 h-4 w-4" /> ELIMINAR
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-black text-red-600 uppercase">¿CONFIRMAS LA ELIMINACIÓN?</AlertDialogTitle>
                    <AlertDialogDescription className="font-bold">
                      Esta acción borrará permanentemente a <span className="font-black text-black">{selectedDriver.fullName}</span> del sistema.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="font-bold uppercase text-xs">Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 font-black uppercase text-xs text-white">ELIMINAR AHORA</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ) : !isLoading && (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed rounded-2xl bg-slate-50/50 opacity-60">
            <User className="h-16 w-16 text-slate-200 mb-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">MAESTRO DE CONDUCTORES VACÍO O NO SELECCIONADO</p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
