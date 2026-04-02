'use client';

/**
 * 🔒 GESTIÓN DE CONDUCTORES - REGLA DE ORO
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
import { ensureStringId } from '@/lib/firestoreId';
import { db } from '@/lib/firebase';

export default function DriversPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(db, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const selectedDriver = useMemo(() => {
    if (!drivers || !selectedDriverId) return null;
    const searchId = ensureStringId(selectedDriverId);
    return drivers.find(d => ensureStringId(d.id) === searchId) || null;
  }, [drivers, selectedDriverId]);

  const handleDelete = async () => {
    if (!firestore || !selectedDriverId) return;
    try {
      const safeDocId = ensureStringId(selectedDriverId);
      await deleteDoc(doc(db, "drivers", safeDocId));
      toast({ title: 'CONDUCTOR ELIMINADO' });
      setSelectedDriverId(null);
    } catch (e) {
      console.error("Fallo al eliminar:", e);
      toast({ variant: 'destructive', title: 'ERROR AL ELIMINAR' });
    }
  };

  return (
    <PageShell
      pageTitle="Base de Conductores"
      description="Sincronización espejo total entre Desarrollo y Público."
      action={
        <Button asChild className="font-black uppercase text-[10px] h-10 px-6 bg-primary shadow-lg">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" /> REGISTRAR
          </Link>
        </Button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 space-y-6 pb-20">
        <Card className="shadow-xl border-primary/10">
          <CardHeader className="bg-slate-50/80 p-4 border-b">
            <CardTitle className="text-[10px] font-black uppercase text-slate-500 flex items-center gap-2">
              <Search className="h-3 w-3" /> LISTADO MAESTRO
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Loader2 className="animate-spin h-5 w-5 text-primary" />
                <span className="text-xs font-bold uppercase text-muted-foreground">Sincronizando con (default)...</span>
              </div>
            ) : (
              <Select onValueChange={(val) => setSelectedDriverId(ensureStringId(val))} value={selectedDriverId || ''}>
                <SelectTrigger className="h-14 text-sm font-bold uppercase border-2 shadow-sm bg-white">
                  <SelectValue placeholder="SELECCIONE UN CONDUCTOR..." />
                </SelectTrigger>
                <SelectContent>
                  {drivers?.map((driver) => (
                    <SelectItem key={driver.id} value={ensureStringId(driver.id)} className="font-bold uppercase text-xs">
                      {driver.fullName} | {driver.rut}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {selectedDriver ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <DriverDetails driver={selectedDriver} />
            
            <div className="mt-6 flex flex-wrap items-center gap-3 p-6 bg-slate-900 rounded-xl shadow-xl">
              <Button asChild className="h-12 px-8 font-black uppercase text-xs bg-blue-600 text-white shadow-lg">
                <Link href={`/archivo-maestro/conductores/${selectedDriver.id}`}>
                  <FileArchive className="mr-2 h-5 w-5" /> EXPEDIENTE DIGITAL
                </Link>
              </Button>
              
              <Button variant="outline" asChild className="h-12 px-8 font-black uppercase text-xs text-white border-2">
                <Link href={`/drivers/edit/${selectedDriver.id}`}>
                  <Pencil className="mr-2 h-4 w-4" /> EDITAR
                </Link>
              </Button>

              <div className="flex-1"></div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="h-12 px-8 font-black uppercase text-xs shadow-sm">
                    <Trash2 className="mr-2 h-4 w-4" /> ELIMINAR
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-black text-red-600 uppercase">¿CONFIRMAR ELIMINACIÓN?</AlertDialogTitle>
                    <AlertDialogDescription className="font-bold text-[10px] tracking-widest uppercase">
                      Se eliminará permanentemente el perfil de {selectedDriver.fullName}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="font-bold uppercase text-xs">Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 font-black uppercase text-xs text-white">Borrar Ahora</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ) : !isLoading && (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed rounded-2xl bg-white/50 opacity-60">
            <User className="h-16 w-16 text-slate-300 mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Seleccione un conductor para ver sus detalles</p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
