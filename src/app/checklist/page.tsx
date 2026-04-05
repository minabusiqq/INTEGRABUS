'use client';

/**
 * ✅ CHECKLIST MAESTRO V200.0
 * REGLA DE ORO: Sincronización absoluta mediante force-dynamic.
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
import { RefreshCw, ClipboardCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehicleDisplayName } from '@/lib/utils';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver, Vehicle } from '@/lib/types';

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

  const allDrivers = useMemo(() => {
    const list = [...(dbDrivers || [])];
    const molieRut = '19.036.666-9';
    if (!list.some(d => d.rut === molieRut)) {
      list.push({ id: 'molie_belen', fullName: 'MOLIE BELEN MADARIAGA MORENO', rut: molieRut } as any);
    }
    return list.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [dbDrivers]);

  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: {
      driverId: '',
      vehicleId: '',
      contract: '',
      startDate: '',
      endDate: '',
      fuelLevel: '',
      adblueLevel: '',
      mileage: '',
      lastMaintenanceDate: '',
      observations: '',
    },
  });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    form.setValue('startDate', today);
    form.setValue('endDate', today);
  }, [form]);

  async function onSubmit(values: ChecklistFormValues) {
    if (!firestore) return;
    try {
      const driver = allDrivers.find(d => String(d.id) === String(values.driverId));
      const vehicle = dbVehicles?.find(v => String(v.id) === String(values.vehicleId));

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'Error: Datos no encontrados' });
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

      toast({ title: 'Inspección enviada con éxito' });
      router.push(`/checklist/${checklistId}`);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al enviar inspección' });
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 p-4 pb-20">
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-black uppercase"><span className="text-[#36a9e1]">Integra</span><span className="text-[#808285]">bus</span></h1>
            <p className="text-[10px] font-black text-slate-400 tracking-[0.3em] mt-2 uppercase">SISTEMA DE SEGURIDAD OPERACIONAL</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card className="shadow-xl border-t-4 border-t-primary">
              <CardHeader className="bg-slate-50 border-b"><CardTitle className="text-xs font-black uppercase">Datos de Identificación</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                <FormField control={form.control} name="driverId" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">Conductor</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2 font-bold uppercase text-xs"><SelectValue placeholder="BUSCAR..." /></SelectTrigger></FormControl>
                        <SelectContent>{allDrivers.map(d => <SelectItem key={d.id} value={String(d.id)} className="font-bold uppercase text-xs">{d.fullName}</SelectItem>)}</SelectContent>
                      </Select>
                    </FormItem>
                )} />
                <FormField control={form.control} name="vehicleId" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">Vehículo</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2 font-bold uppercase text-xs"><SelectValue placeholder="BUSCAR..." /></SelectTrigger></FormControl>
                        <SelectContent>{dbVehicles?.map(v => <SelectItem key={v.id} value={String(v.id)} className="font-bold uppercase text-xs">{getVehicleDisplayName(v)} | {v.licensePlate}</SelectItem>)}</SelectContent>
                      </Select>
                    </FormItem>
                )} />
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button type="submit" disabled={form.formState.isSubmitting} className="h-16 px-12 text-lg font-black uppercase rounded-xl shadow-lg bg-primary text-white">
                {form.formState.isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : <ClipboardCheck className="mr-2" />}
                ENVIAR INSPECCIÓN
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
