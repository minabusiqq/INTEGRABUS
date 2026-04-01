'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { PlusCircle, Pencil, Trash2, Loader2, User } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { deleteDriver } from '@/lib/drivers';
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

export default function DriversPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  const { data: drivers, isLoading } = useCollection<Driver>(driversQuery);

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    try {
      await deleteDriver(firestore, id);
      toast({ title: 'CONDUCTOR ELIMINADO' });
    } catch (e) {
      toast({ variant: 'destructive', title: 'ERROR AL ELIMINAR' });
    }
  };

  return (
    <PageShell
      pageTitle="Gestión de Conductores"
      description="Listado maestro de operadores y personal de conducción."
      action={
        <Button asChild className="font-black uppercase text-xs h-11 px-6 shadow-lg">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" /> CREAR NUEVO CONDUCTOR
          </Link>
        </Button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border bg-white shadow-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-black text-[10px] uppercase">Operador</TableHead>
                <TableHead className="font-black text-[10px] uppercase">RUT</TableHead>
                <TableHead className="font-black text-[10px] uppercase">Teléfono</TableHead>
                <TableHead className="font-black text-[10px] uppercase">Nacionalidad</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center"><Loader2 className="animate-spin mx-auto h-8 w-8 text-primary" /></TableCell></TableRow>
              ) : drivers && drivers.length > 0 ? (
                drivers.map(driver => (
                  <TableRow key={driver.id} className="hover:bg-slate-50 transition-colors h-16">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary"><User className="h-4 w-4" /></div>
                        <div>
                          <p className="font-bold text-xs uppercase leading-tight">{driver.fullName}</p>
                          <p className="text-[10px] text-muted-foreground">{driver.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold uppercase">{driver.rut}</TableCell>
                    <TableCell className="text-xs">{driver.phone}</TableCell>
                    <TableCell className="text-xs font-medium">{driver.nationality}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-blue-600">
                          <Link href={`/drivers/edit/${driver.id}`}><Pencil className="h-4 w-4" /></Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600"><Trash2 className="h-4 w-4" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-black uppercase">¿Eliminar Conductor?</AlertDialogTitle>
                              <AlertDialogDescription>Esta acción borrará definitivamente a {driver.fullName} del sistema.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="font-bold uppercase text-xs">Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(driver.id)} className="bg-red-600 font-black uppercase text-xs">Eliminar</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-medium italic">No hay conductores registrados.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </PageShell>
  );
}
