'use client';

/**
 * 🔒 GESTIÓN DE CONDUCTORES - REGLA DE ORO V600.0
 * Sincronización espejo total mediante force-dynamic.
 */
export const dynamic = "force-dynamic";

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Pencil, Trash2, Loader2, User, FileArchive } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useState, useMemo } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DriverDetails } from '@/components/drivers/driver-details';
import { ensureStringId } from '@/lib/firestoreId';
import { db } from '@/lib/firebase';

export default function DriversPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  
  // Consulta directa a la DB (default) sin caché
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(db, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!drivers || !selectedDriverId) return null;
    return drivers.find(d => ensureStringId(d.id) === selectedDriverId) || null;
  }, [drivers, selectedDriverId]);

  const handleDelete = async () => {
    if (!selectedDriverId) return;
    try {
      await deleteDoc(doc(db, "drivers", selectedDriverId));
      toast({ title: 'CONDUCTOR ELIMINADO' });
      setSelectedDriverId(null);
    } catch (e) {
      toast({ variant: 'destructive', title: 'ERROR AL ELIMINAR' });
    }
  };

  return (
    <PageShell
      pageTitle="Base de Conductores"
      description="Sincronización espejo total. No hay sorpresas."
      action={
        <Button asChild className="font-black uppercase text-[10px] h-10 px-6 bg-primary shadow-lg">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" /> REGISTRAR
          </Link>
        </Button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 space-y-6 pb-20">
        <Card className="shadow-xl border-t-4 border-t-primary">
          <CardHeader className="bg-slate-50/80 border-b">
            <CardTitle className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Listado Maestro de Personal</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? <div className="flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div> : (
              <Select onValueChange={setSelectedDriverId} value={selectedDriverId || ''}>
                <SelectTrigger className="h-14 font-bold border-2 text-primary">
                  <SelectValue placeholder="SELECCIONE UN CONDUCTOR PARA GESTIONAR..." />
                </SelectTrigger>
                <SelectContent>
                  {drivers?.map(d => (
                    <SelectItem key={d.id} value={ensureStringId(d.id)} className="font-bold uppercase text-xs">
                      {d.fullName} | {d.rut}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {selectedDriver ? (
          <div className="animate-in fade-in zoom-in-95 duration-300">
            <DriverDetails driver={selectedDriver} />
            <div className="mt-6 flex flex-wrap items-center gap-3 p-6 bg-slate-900 rounded-xl shadow-xl">
              <Button asChild className="h-12 px-8 font-black uppercase text-xs bg-blue-600 hover:bg-blue-700">
                <Link href={`/archivo-maestro/conductores/${selectedDriver.id}`}>
                  <FileArchive className="mr-2 h-5 w-5" /> EXPEDIENTE DIGITAL
                </Link>
              </Button>
              <Button variant="outline" asChild className="h-12 px-8 font-black uppercase text-xs text-white border-2 hover:bg-white hover:text-black">
                <Link href={`/drivers/edit/${selectedDriver.id}`}><Pencil className="mr-2 h-4 w-4" /> EDITAR DATOS</Link>
              </Button>
              <div className="flex-1" />
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="destructive" className="h-12 px-8 font-black uppercase text-xs">ELIMINAR</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader><AlertDialogTitle className="font-black text-red-600">¿BORRAR REGISTRO?</AlertDialogTitle></AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="font-bold uppercase text-xs">CANCELAR</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 font-black text-xs">BORRAR AHORA</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed rounded-2xl opacity-40">
            <User className="h-16 w-16 mb-4 text-slate-300" />
            <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Seleccione un perfil para operar</p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
