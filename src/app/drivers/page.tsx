'use client';

/**
 * 🚀 VISTA CONDUCTORES PROFESIONAL V2.0
 * Implementa Accordion (Desplegable) y forzado dinámico para producción.
 */

export const dynamic = "force-dynamic";

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '@/components/ui/accordion';
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  Loader2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Flag
} from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';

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
      toast({ title: 'CONDUCTOR ELIMINADO', description: 'El registro ha sido removido con éxito.' });
    } catch (e) {
      toast({ variant: 'destructive', title: 'ERROR', description: 'No se pudo eliminar el registro.' });
    }
  };

  return (
    <PageShell
      pageTitle="Gestión de Conductores"
      description="Listado maestro interactivo de operadores."
      action={
        <Button asChild className="font-black uppercase text-[10px] h-10 px-6 shadow-lg">
          <Link href="/drivers/new">
            <PlusCircle className="mr-2 h-4 w-4" /> REGISTRAR NUEVO
          </Link>
        </Button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 pb-20">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border shadow-sm">
            <Loader2 className="animate-spin h-10 w-10 text-primary mb-4" />
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Sincronizando con la nube...</p>
          </div>
        ) : drivers && drivers.length > 0 ? (
          <div className="bg-white rounded-xl border shadow-xl overflow-hidden">
            <div className="p-4 bg-slate-50 border-b">
                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                    Total Registrados: {drivers.length}
                </p>
            </div>
            <Accordion type="single" collapsible className="w-full">
              {drivers.map((driver) => (
                <AccordionItem key={driver.id} value={driver.id} className="border-b px-4 hover:bg-slate-50/50 transition-colors">
                  <AccordionTrigger className="hover:no-underline py-6">
                    <div className="flex items-center gap-4 text-left w-full">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-black text-xs sm:text-sm uppercase tracking-tight truncate">
                          {driver.fullName}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          RUT: {driver.rut}
                        </span>
                      </div>
                      <div className="hidden sm:block mr-4">
                        <Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20 text-primary px-3 h-6">
                            {driver.status || 'Disponible'}
                        </Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-dashed">
                      {/* Columna 1: Contacto */}
                      <div className="space-y-3">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Contacto Directo</p>
                        <div className="flex items-center gap-3 text-xs">
                          <Mail className="h-4 w-4 text-primary" />
                          <span className="font-medium">{driver.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <Phone className="h-4 w-4 text-primary" />
                          <span className="font-medium">{driver.phone}</span>
                        </div>
                      </div>

                      {/* Columna 2: Ubicación y Origen */}
                      <div className="space-y-3">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Ubicación y Origen</p>
                        <div className="flex items-center gap-3 text-xs">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span className="font-medium uppercase">{driver.address}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <Flag className="h-4 w-4 text-primary" />
                          <span className="font-medium uppercase">{driver.nationality}</span>
                        </div>
                      </div>

                      {/* Columna 3: Datos Personales */}
                      <div className="space-y-3">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Información Personal</p>
                        <div className="flex items-center gap-3 text-xs">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span className="font-medium">Nacido el: {driver.birthDate ? new Date(driver.birthDate + 'T00:00:00').toLocaleDateString('es-CL') : 'S/I'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <User className="h-4 w-4 text-primary" />
                          <span className="font-medium uppercase">Sexo: {driver.sex || 'S/I'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-8 pt-4 border-t">
                      <Button variant="outline" size="sm" asChild className="h-9 px-4 font-bold text-[10px] uppercase border-2">
                        <Link href={`/drivers/edit/${driver.id}`}>
                          <Pencil className="mr-2 h-3.5 w-3.5" /> Editar
                        </Link>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="h-9 px-4 font-bold text-[10px] uppercase shadow-md">
                            <Trash2 className="mr-2 h-3.5 w-3.5" /> Eliminar
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-black uppercase text-red-600">¿Confirmas la eliminación?</AlertDialogTitle>
                            <AlertDialogDescription className="font-medium">
                              Esta acción borrará definitivamente a <span className="font-black">{driver.fullName}</span> del archivo maestro. No se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="font-bold text-xs uppercase">Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(driver.id)} className="bg-red-600 font-black text-xs uppercase">Eliminar Ahora</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed rounded-2xl bg-slate-50">
            <User className="h-16 w-16 text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">No se encontraron conductores en la base de datos</p>
            <Button asChild className="mt-6" variant="outline">
                <Link href="/drivers/new">Agregar mi primer conductor</Link>
            </Button>
          </div>
        )}
      </div>
    </PageShell>
  );
}
