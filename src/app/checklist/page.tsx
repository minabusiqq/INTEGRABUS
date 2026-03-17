'use client';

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
import { Loader, ClipboardCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehicleDisplayName } from '@/lib/utils';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver, Vehicle } from '@/lib/types';

const checklistSchema = z.object({
  vehicleId: z.string({ required_error: 'Debe seleccionar un bus.' }),
  startDate: z.string({ required_error: 'La fecha de inicio es requerida.' }),
  driverId: z.string({ required_error: 'Debe seleccionar un conductor.' }),
  contract: z.string({ required_error: 'Debe seleccionar un cliente.' }),
  fuelLevel: z.string({ required_error: 'Debe seleccionar el nivel de combustible.' }),
  endDate: z.string({ required_error: 'La fecha de término es requerida.' }),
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

  const driversQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null),
    [firestore]
  );
  const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null),
    [firestore]
  );
  const { data: vehiclesData, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  const sortedVehicles = useMemo(() => {
    if (!vehiclesData) return [];
    const order = ['B101', 'B102', 'B103', 'B104', 'B105', 'M101', 'M102'];
    return [...vehiclesData].sort((a, b) => {
      const indexA = order.indexOf(String(a.busNumber));
      const indexB = order.indexOf(String(b.busNumber));
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return String(a.busNumber).localeCompare(String(b.busNumber), undefined, { numeric: true });
    });
  }, [vehiclesData]);

  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: {
      vehicleId: '',
      startDate: '',
      driverId: '',
      contract: '',
      fuelLevel: '',
      endDate: '',
      adblueLevel: '',
      lastMaintenanceDate: '',
      mileage: '',
      observations: '',
    },
  });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    form.setValue('startDate', today);
    form.setValue('endDate', today);
  }, [form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: ChecklistFormValues) {
    if (!firestore) return;

    try {
      const driver = drivers?.find(d => String(d.id) === String(values.driverId));
      const vehicle = sortedVehicles.find(v => String(v.id) === String(values.vehicleId));

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'Error de Datos', description: 'Selección no válida.' });
        return;
      }
      
      const checklistId = await addChecklist({
        db: firestore,
        checklistData: {
            ...values,
            driverName: String(driver.fullName),
            driverRut: String(driver.rut),
            vehicleBusNumber: String(vehicle.busNumber),
            vehicleLicensePlate: String(vehicle.licensePlate),
        }
      });

      toast({ title: 'Checklist Enviado' });
      router.push(`/checklist/${checklistId}`);

    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al enviar' });
    }
  }

  return (
    <div className="flex flex-col flex-grow items-center justify-center bg-gray-50 dark:bg-gray-800 p-4">
      <div className="w-full max-w-4xl py-8">
        <div className="mb-8 flex flex-col items-center text-center">
            <h1 className="mt-4 text-4xl font-bold tracking-tight">
                <span style={{color: '#36a9e1'}}>Integra</span><span style={{color: '#808285'}}>bus</span>
            </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl">
            Inspección Pre-Uso de Vehículos. Complete todos los campos.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-t-4 border-t-primary shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="text-primary" />
                    Información del Viaje
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <FormField
                  control={form.control}
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehículo</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingVehicles}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-primary/20">
                            <SelectValue placeholder={isLoadingVehicles ? "Cargando..." : "Selecciona un bus"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sortedVehicles.map(v => (
                            <SelectItem key={v.id} value={String(v.id)}>
                                {getVehicleDisplayName(v)} | {String(v.licensePlate)}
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
                  name="driverId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Realizado Por</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingDrivers}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-primary/20">
                            <SelectValue placeholder={isLoadingDrivers ? "Cargando..." : "Selecciona conductor"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {drivers?.map(d => (
                            <SelectItem key={d.id} value={String(d.id)}>{String(d.fullName)}</SelectItem>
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
                      <FormLabel>Cliente / Contrato</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-primary/20"><SelectValue placeholder="Seleccionar" /></SelectTrigger></FormControl>
                        <SelectContent>
                           <SelectItem value="PYB">PYB</SelectItem>
                           <SelectItem value="TECK (SERVICIOS)">TECK (SERVICIOS)</SelectItem>
                           <SelectItem value="BHP">BHP</SelectItem>
                           <SelectItem value="COLLAHUASI">COLLAHUASI</SelectItem>
                           <SelectItem value="SERVICIO SPOT">SERVICIO SPOT</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField control={form.control} name="startDate" render={({ field }) => ( <FormItem><FormLabel>Fecha Inicio</FormLabel><FormControl><Input type="date" className="h-12" {...field} /></FormControl></FormItem> )} />
                 <FormField control={form.control} name="endDate" render={({ field }) => ( <FormItem><FormLabel>Fecha Término</FormLabel><FormControl><Input type="date" className="h-12" {...field} /></FormControl></FormItem> )} />
                 <FormField control={form.control} name="fuelLevel" render={({ field }) => ( 
                    <FormItem><FormLabel>Combustible</FormLabel>
                       <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12"><SelectValue placeholder="Nivel" /></SelectTrigger></FormControl>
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
                <FormField control={form.control} name="adblueLevel" render={({ field }) => ( 
                    <FormItem><FormLabel>AdBlue</FormLabel>
                       <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12"><SelectValue placeholder="Nivel" /></SelectTrigger></FormControl>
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
                  <FormField control={form.control} name="lastMaintenanceDate" render={({ field }) => ( <FormItem><FormLabel>Última Mantención</FormLabel><FormControl><Input type="date" className="h-12" {...field} /></FormControl></FormItem> )} />
                  <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem><FormLabel>Kilometraje Actual</FormLabel><FormControl><Input type="number" className="h-12" placeholder="Ingresa KM" {...field} /></FormControl></FormItem> )} />
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} className="h-14 px-12 text-lg font-bold rounded-xl shadow-xl hover:scale-105 transition-transform">
                {isSubmitting && <Loader className="mr-2 h-5 w-5 animate-spin" />}
                ENVIAR CHECKLIST
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
