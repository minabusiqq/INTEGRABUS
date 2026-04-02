'use client';

/**
 * 🔒 PANEL MAESTRO DE CONDUCTORES V4.0 - ESTABILIDAD TOTAL
 * Implementa LISTA DESPLEGABLE para optimizar recursos.
 * Forzado dinámico para garantizar sincronización Dev/Published.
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
  CardTitle 
} from '@/components/ui/card';
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  Loader2, 
  User, 
  Search,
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
      await deleteDoc(doc(firestore, "drivers", String(selectedDriverId)));
      toast({ title: 'REGISTRO ELIMINADO' });
      setSelectedDriverId(null);
    } catch (e) {
      toast({ variant: 'destructive', title: 'FALLO EN COMUNICACIÓN' });
    }
  };

  return (
    <PageShell
      pageTitle="Maestro de Conductores"
      description="Selecciona un operador para gestionar su expediente digital."
      action={
        <Button asChild className="font-black uppercase text-[10px] h-10 px-6 shadow-xl bg-primary text-white">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" /> REGISTRAR NUEVO
          </Link>
        </Button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 space-y-6 pb-20">
        {/* BUSCADOR DESPLEGABLE PROFESIONAL */}
        <Card className="shadow-2xl border-primary/10 overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/80 p-4 border-b">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Search className="h-3 w-3" /> SELECCIÓN DE PERSONAL ACTIVO
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Loader2 className="animate-spin h-5 w-5 text-primary" />
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Sincronizando con la nube...</span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4">
                <Select onValueChange={setSelectedDriverId} value={selectedDriverId || ''}>
                  <SelectTrigger className="h-14 text-sm font-black uppercase border-2 focus:ring-primary flex-1 shadow-sm">
                    <SelectValue placeholder="DESPLIEGUE LA LISTA DE CONDUCTORES..." />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers && drivers.length > 0 ? drivers.map((driver) => (
                      <SelectItem key={driver.id} value={driver.id} className="font-bold uppercase text-xs">
                        {driver.fullName} | {driver.rut}
                      </SelectItem>
                    )) : (
                      <div className="p-4 text-center text-xs font-bold text-muted-foreground">NO HAY CONDUCTORES REGISTRADOS</div>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* VISTA DETALLADA CONDICIONAL */}
        {selectedDriver ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <DriverDetails driver={selectedDriver} />
            
            <div className="mt-6 flex flex-wrap items-center gap-3 p-6 bg-slate-900 rounded-xl border shadow-2xl">
              <Button asChild className="h-12 px-8 font-black uppercase text-xs tracking-widest shadow-lg bg-blue-600 hover:bg-blue-700 text-white">
                <Link href={`/archivo-maestro/conductores/${selectedDriver.id}`}>
                  <FileArchive className="mr-2 h-5 w-5" /> EXPEDIENTE DIGITAL
                </Link>
              </Button>
              
              <Button variant="outline" asChild className="h-12 px-8 font-black uppercase text-xs tracking-widest border-2 text-white hover:bg-white/10">
                <Link href={`/drivers/edit/${selectedDriver.id}`}>
                  <Pencil className="mr-2 h-4 w-4" /> EDITAR PERFIL
                </Link>
              </Button>

              <div className="flex-1"></div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="h-12 px-8 font-black uppercase text-xs tracking-widest">
                    <Trash2 className="mr-2 h-4 w-4" /> ELIMINAR REGISTRO
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-black text-red-600 uppercase">¿CONFIRMAS LA ELIMINACIÓN PERMANENTE?</AlertDialogTitle>
                    <AlertDialogDescription className="font-bold text-slate-700">
                      El operador <span className="font-black text-black underline">{selectedDriver.fullName}</span> será removido de toda la base de datos de IntegraBus.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="font-bold uppercase text-xs">CANCELAR</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 font-black uppercase text-xs text-white">ELIMINAR AHORA</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ) : !isLoading && (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed rounded-2xl bg-slate-100/50 opacity-60">
            <User className="h-20 w-20 text-slate-300 mb-4" />
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-400">SELECCIONE UN CONDUCTOR PARA GESTIONAR</p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
