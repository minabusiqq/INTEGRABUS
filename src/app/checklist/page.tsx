
'use client';

/**
 * ✅ CHECKLIST EN VIVO V30.0
 * Forzado dinámico absoluto para sincronización Dev/Published.
 * Inclusión de Molie Belen con protección contra duplicados.
 */

export const dynamic = "force-dynamic";

import React, { useMemo, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Loader, ClipboardCheck, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehicleDisplayName, cn } from '@/lib/utils';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver, Vehicle } from '@/lib/types';
import { safeId } from '@/lib/firestore-id';

const checklistSchema = z.object({
  driverId: z.string({ required_error: 'Seleccione un conductor.' }),
  vehicleId: z.string({ required_error: 'Seleccione un vehículo.' }),
  contract: z.string({ required_error: 'Seleccione cliente.' }),
  startDate: z.string().min(1, 'Requerido'),
  endDate: z.string().min(1, 'Requerido'),
  fuelLevel: z.string().min(1, 'Requerido'),
  adblueLevel: z.string().min(1, 'Requerido'),
  mileage: z.string().min(1, 'Requerido'),
  lastMaintenanceDate: z.string().min(1, 'Requerido'),
  observations: z.string().optional(),
});

type ChecklistFormValues = z.infer<typeof checklistSchema>;

export default function ChecklistPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  // Consulta en vivo a la base de datos (default)
  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  const { data: dbDrivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null),
    [firestore]
  );
  const { data: dbVehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  // GESTIÓN DE CONDUCTORES SIN DUPLICADOS
  const allDrivers = useMemo(() => {
    const list = [...(dbDrivers || [])];
    
    // Conductor forzado solicitado por el usuario
    const molie = {
      id: '190366669',
      fullName: 'MOLIE BELEN MADARIAGA MORENO',
      rut: '19.036.666-9'
    } as Driver;

    // Verificar si ya existe por RUT (limpio) para evitar duplicados
    const molieRutClean = '190366669';
    const exists = list.some(d => String(d.rut || "").replace(/\D/g, '') === molieRutClean);
    
    if (!exists) {
      list.push(molie);
    }

    return list.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [dbDrivers]);

  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: {
      driverId: '',
      vehicleId: '',
      contract: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      fuelLevel: '',
      adblueLevel: '',
      mileage: '',
      lastMaintenanceDate: '',
      observations: '',
    },
  });

  async function onSubmit(values: ChecklistFormValues) {
    if (!firestore) return;

    try {
      const driver = allDrivers.find(d => safeId(d.id) === safeId(values.driverId));
      const vehicle = dbVehicles?.find(v => safeId(v.id) === safeId(values.vehicleId));

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'DATOS NO ENCONTRADOS EN EL SISTEMA' });
        return;
      }
      
      const checklistId = await addChecklist({
        db: firestore,
        checklistData: {
            ...values,
            driverName: driver.fullName,
            driverRut: driver.rut,
            vehicleBusNumber: vehicle.busNumber,
            vehicleLicensePlate: vehicle.licensePlate,
        }
      });

      toast({ title: 'CHECKLIST ENVIADO EXITOSAMENTE' });
      router.push(`/checklist/${checklistId}`);
    } catch (error) {
      toast({ variant: 'destructive', title: 'ERROR DE COMUNICACIÓN CON LA NUBE' });
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 p-4 pb-20">
      <div className="w-full max-w-4xl mx-auto py-8">
        <div className="text-center mb-10">
            <h1 className="text-4xl font-black uppercase tracking-tighter">
                <span className="text-[#36a9e1]">Integra</span><span className="text-[#808285]">bus</span>
            </h1>
            <p className="text-[10px] font-black text-slate-400 mt-2 tracking-[0.3em]">OPERACIONES MINABUS SPA</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card className="shadow-2xl border-t-4 border-t-primary">
              <CardHeader className="bg-slate-50 border-b">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-primary">Identificación del Servicio</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                <FormField
                  control={form.control}
                  name="driverId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase">Nombre del Conductor</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-2 font-bold uppercase text-xs">
                            <SelectValue placeholder={isLoadingDrivers ? "Sincronizando..." : "BUSCAR CONDUCTOR..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allDrivers.map(d => (
                            <SelectItem key={d.id} value={safeId(d.id)} className="font-bold uppercase text-xs">{d.fullName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase">Vehículo Asignado</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-2 font-bold uppercase text-xs">
                            <SelectValue placeholder={isLoadingVehicles ? "Cargando flota..." : "BUSCAR BUS/MINIBUS..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {dbVehicles?.map(v => (
                            <SelectItem key={v.id} value={safeId(v.id)} className="font-bold uppercase text-xs">
                                {getVehicleDisplayName(v)} | {v.licensePlate}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contract"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="text-[10px] font-black uppercase">Cliente / Contrato</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-2 font-bold uppercase text-xs"><SelectValue placeholder="SELECCIONAR CLIENTE..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           <SelectItem value="PYB" className="font-bold uppercase text-xs">PYB</SelectItem>
                           <SelectItem value="TECK (SERVICIOS)" className="font-bold uppercase text-xs">TECK (SERVICIOS)</SelectItem>
                           <SelectItem value="BHP" className="font-bold uppercase text-xs">BHP</SelectItem>
                           <SelectItem value="COLLAHUASI" className="font-bold uppercase text-xs">COLLAHUASI</SelectItem>
                           <SelectItem value="SERVICIO SPOT" className="font-bold uppercase text-xs">SERVICIO SPOT</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card className="shadow-2xl">
              <CardHeader className="bg-slate-50 border-b">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-primary">Estado Técnico y Niveles</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem><FormLabel className="text-[10px] font-black uppercase">Kilometraje</FormLabel><FormControl><Input type="number" className="h-12 border-2 text-xl font-black" {...field} /></FormControl></FormItem> )} />
                  <FormField control={form.control} name="fuelLevel" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[10px] font-black uppercase">Petróleo</FormLabel>
                       <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2 font-bold"><SelectValue placeholder="NIVEL" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="0">0</SelectItem><SelectItem value="1/4">1/4</SelectItem><SelectItem value="1/2">1/2</SelectItem><SelectItem value="3/4">3/4</SelectItem><SelectItem value="FULL">FULL</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="adblueLevel" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[10px] font-black uppercase">AdBlue</FormLabel>
                       <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2 font-bold"><SelectValue placeholder="NIVEL" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="0">0</SelectItem><SelectItem value="1/4">1/4</SelectItem><SelectItem value="1/2">1/2</SelectItem><SelectItem value="3/4">3/4</SelectItem><SelectItem value="FULL">FULL</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
              </CardContent>
            </Card>

            <div className="flex justify-center pt-10">
              <Button type="submit" disabled={form.formState.isSubmitting} className="h-20 px-16 text-xl font-black uppercase rounded-2xl shadow-2xl bg-primary hover:scale-105 transition-transform">
                {form.formState.isSubmitting ? <RefreshCw className="animate-spin mr-3 h-8 w-8" /> : <ClipboardCheck className="mr-3 h-8 w-8" />}
                FINALIZAR E INVIAR INSPECCIÓN
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
