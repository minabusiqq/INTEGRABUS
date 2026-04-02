'use client';

/**
 * ✅ CHECKLIST DINÁMICO V15.0 - SOLUCIÓN DEFINITIVA DESINCRO
 * 1. Forzado dinámico para eliminar caché de producción.
 * 2. Eliminación de lista estática para evitar duplicados.
 * 3. Sincronización absoluta con la base de datos (default).
 */

export const dynamic = "force-dynamic";

import React, { useMemo, useEffect, useState } from 'react';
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
import { Loader, ClipboardCheck, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehicleDisplayName } from '@/lib/utils';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver, Vehicle } from '@/lib/types';

const checklistSchema = z.object({
  vehicleId: z.string({ required_error: 'Debe seleccionar un vehículo.' }),
  startDate: z.string({ required_error: 'La fecha es requerida.' }),
  driverId: z.string({ required_error: 'Debe seleccionar un conductor.' }),
  contract: z.string({ required_error: 'Debe seleccionar un cliente.' }),
  fuelLevel: z.string({ required_error: 'Debe seleccionar el nivel de combustible.' }),
  endDate: z.string({ required_error: 'La fecha es requerida.' }),
  adblueLevel: z.string({ required_error: 'Debe seleccionar el nivel de AdBlue.' }),
  lastMaintenanceDate: z.string({ required_error: 'La fecha es requerida.' }),
  mileage: z.string().min(1, 'El kilometraje es requerido.'),
  observations: z.string().optional(),
});

type ChecklistFormValues = z.infer<typeof checklistSchema>;

export default function ChecklistPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  // CONSULTA DIRECTA A LA BASE DE DATOS (DEFAULT)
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

  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: {
      vehicleId: '',
      startDate: new Date().toISOString().split('T')[0],
      driverId: '',
      contract: '',
      fuelLevel: '',
      endDate: new Date().toISOString().split('T')[0],
      adblueLevel: '',
      lastMaintenanceDate: '',
      mileage: '',
      observations: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: ChecklistFormValues) {
    if (!firestore) return;

    try {
      // Buscamos los datos extendidos del conductor y vehículo para el registro
      const driver = dbDrivers?.find(d => String(d.id) === String(values.driverId));
      const vehicle = dbVehicles?.find(v => String(v.id) === String(values.vehicleId));

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'Error: Conductor o Vehículo no encontrado en sistema.' });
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

      toast({ title: 'CHECKLIST ENVIADO', description: 'Se ha registrado correctamente.' });
      router.push(`/checklist/${checklistId}`);

    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al enviar datos a la nube.' });
    }
  }

  return (
    <div className="flex flex-col flex-grow items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-4xl py-8">
        <div className="mb-8 flex flex-col items-center text-center">
            <h1 className="mt-4 text-4xl font-black tracking-tighter uppercase">
                <span className="text-[#36a9e1]">Integra</span><span className="text-[#808285]">bus</span>
            </h1>
          <p className="text-slate-500 mt-4 max-w-2xl font-bold uppercase text-[10px] tracking-[0.2em]">
            Formulario de Inspección Pre-Operacional | MinaBus @2025
          </p>
        </div>

        {!isLoadingDrivers && dbDrivers?.length === 0 && (
            <Card className="mb-6 border-red-200 bg-red-50">
                <CardContent className="p-4 flex items-center gap-3 text-red-700">
                    <AlertCircle />
                    <p className="text-xs font-bold uppercase">No hay conductores registrados en la base de datos (default). Agrégalos en el panel Admin.</p>
                </CardContent>
            </Card>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-t-4 border-t-primary shadow-2xl overflow-hidden">
              <CardHeader className="bg-slate-50/50">
                <CardTitle className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-primary">
                    <ClipboardCheck className="h-5 w-5" />
                    IDENTIFICACIÓN DE VIAJE
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 pt-6">
                 <FormField
                  control={form.control}
                  name="driverId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase text-slate-500">Conductor</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingDrivers}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-2 font-bold uppercase text-xs">
                            <SelectValue placeholder={isLoadingDrivers ? "Sincronizando..." : "BUSCAR CONDUCTOR..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {dbDrivers?.map(d => (
                            <SelectItem key={d.id} value={String(d.id)} className="font-bold uppercase text-xs">
                                {d.fullName}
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
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase text-slate-500">Vehículo</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingVehicles}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-2 font-bold uppercase text-xs">
                            <SelectValue placeholder={isLoadingVehicles ? "Cargando..." : "BUSCAR BUS/MINIBUS..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {dbVehicles?.map(v => (
                            <SelectItem key={v.id} value={String(v.id)} className="font-bold uppercase text-xs">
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
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase text-slate-500">Cliente</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2 font-bold uppercase text-xs"><SelectValue placeholder="SELECCIONAR..." /></SelectTrigger></FormControl>
                        <SelectContent>
                           <SelectItem value="PYB" className="font-bold text-xs uppercase">PYB</SelectItem>
                           <SelectItem value="TECK (SERVICIOS)" className="font-bold text-xs uppercase">TECK (SERVICIOS)</SelectItem>
                           <SelectItem value="BHP" className="font-bold text-xs uppercase">BHP</SelectItem>
                           <SelectItem value="COLLAHUASI" className="font-bold text-xs uppercase">COLLAHUASI</SelectItem>
                           <SelectItem value="SERVICIO SPOT" className="font-bold text-xs uppercase">SERVICIO SPOT</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField control={form.control} name="startDate" render={({ field }) => ( <FormItem><FormLabel className="text-[10px] font-black uppercase">Fecha Inicio</FormLabel><FormControl><Input type="date" className="h-12 border-2 font-bold" {...field} /></FormControl></FormItem> )} />
                 <FormField control={form.control} name="endDate" render={({ field }) => ( <FormItem><FormLabel className="text-[10px] font-black uppercase">Fecha Término</FormLabel><FormControl><Input type="date" className="h-12 border-2 font-bold" {...field} /></FormControl></FormItem> )} />
                 <FormField control={form.control} name="fuelLevel" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[10px] font-black uppercase">Combustible</FormLabel>
                       <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2 font-bold"><SelectValue placeholder="NIVEL" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="0">0</SelectItem>
                          <SelectItem value="1/4">1/4</SelectItem>
                          <SelectItem value="1/2">1/2</SelectItem>
                          <SelectItem value="3/4">3/4</SelectItem>
                          <SelectItem value="FULL">Full</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel className="text-[10px] font-black uppercase">Kilometraje Actual</FormLabel><FormControl><Input type="number" className="h-12 border-2 text-xl font-black text-primary" placeholder="000000" {...field} /></FormControl></FormItem> )} />
                  <FormField control={form.control} name="lastMaintenanceDate" render={({ field }) => ( <FormItem><FormLabel className="text-[10px] font-black uppercase">Última Mantención</FormLabel><FormControl><Input type="date" className="h-12 border-2" {...field} /></FormControl></FormItem> )} />
              </CardContent>
            </Card>

            <div className="flex justify-end pb-20">
              <Button type="submit" disabled={isSubmitting} className="h-16 px-12 text-lg font-black uppercase rounded-xl shadow-2xl bg-primary text-white hover:scale-105 transition-transform">
                {isSubmitting ? <Loader className="mr-2 h-6 w-6 animate-spin" /> : <ClipboardCheck className="mr-2 h-6 w-6" />}
                ENVIAR INSPECCIÓN A SUPERVISOR
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
