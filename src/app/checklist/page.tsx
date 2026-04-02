'use client';

/**
 * ✅ CHECKLIST MAESTRO V7.0 - RESTAURADO Y SINCRONIZADO
 * Se recupera la lista original de conductores y se añade a Molie Belen.
 * El sistema mezcla la lista estática con los datos de Firestore.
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
import { Loader, ClipboardCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehicleDisplayName } from '@/lib/utils';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Driver, Vehicle } from '@/lib/types';

// 📋 LISTA DE CONDUCTORES RESTAURADA (BASE DE DATOS SEGURA)
const BASE_DRIVERS = [
    { id: '190366669', fullName: 'MOLIE BELEN MADARIAGA MORENO', rut: '19.036.666-9' },
    { id: '123959205', fullName: 'LIDIA SUSANA ALMENDARES MERCADO', rut: '12.395.920-5' },
    { id: '102902629', fullName: 'ERNESTO SIMON GOMEZ MAMANI', rut: '10.290.262-9' },
    { id: '14103703k', fullName: 'JAVIER ISAIAS FIGUEROA ZARATE', rut: '14.103.703-k' },
    { id: '12436101k', fullName: 'JUAN ARNOLDO LECAROS GALVEZ', rut: '12.436.101-k' },
    { id: '99271736', fullName: 'LUIS SEGUNDO ARAYA FRITIS', rut: '9.927.173-6' },
    { id: '65906821', fullName: 'GUILLERMO RICARDO BRAVO GODOY', rut: '6.590.682-1' },
    { id: '60889422', fullName: 'MARIO OLGUIN MARTINEZ', rut: '6.088.942-2' },
    { id: '106311544', fullName: 'MARCELO ISMAEL OTAIZA VARAS', rut: '10.631.154-4' },
    { id: '74882234', fullName: 'CARLOS RODOLFO VALENZUELA SEURA', rut: '7.488.223-4' },
    { id: '118218310', fullName: 'JOHN ALEX ANGULO GONZALEZ', rut: '11.821.831-0' },
];

const checklistSchema = z.object({
  vehicleId: z.string({ required_error: 'Debe seleccionar un vehículo.' }),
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
  const { data: dbDrivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null),
    [firestore]
  );
  const { data: dbVehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  // Mezcla inteligente: Base Drivers + Conductores de la DB
  const allDrivers = useMemo(() => {
    const list = [...BASE_DRIVERS];
    if (dbDrivers) {
        dbDrivers.forEach(d => {
            const cleanId = String(d.id).replace(/\./g, '').replace(/-/g, '').toLowerCase();
            if (!list.some(existing => String(existing.id) === cleanId)) {
                list.push({ id: cleanId, fullName: d.fullName, rut: d.rut });
            }
        });
    }
    return list.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [dbDrivers]);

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
      const driver = allDrivers.find(d => String(d.id) === values.driverId);
      const vehicle = dbVehicles?.find(v => String(v.id) === values.vehicleId);

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'Error de Selección' });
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

      toast({ title: 'Checklist Enviado Correctamente' });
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
            Inspección Pre-Uso Obligatoria. Complete todos los campos para validar su salida a faena.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-t-4 border-t-primary shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="text-primary" />
                    Información del Conductor y Vehículo
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <FormField
                  control={form.control}
                  name="driverId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Conductor</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingDrivers}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-primary/20 bg-white">
                            <SelectValue placeholder={isLoadingDrivers ? "Cargando..." : "Selecciona tu nombre"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allDrivers.map(d => (
                            <SelectItem key={d.id} value={String(d.id)}>{d.fullName}</SelectItem>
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
                      <FormLabel>Vehículo a Cargo</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingVehicles}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-primary/20 bg-white">
                            <SelectValue placeholder={isLoadingVehicles ? "Cargando flota..." : "Bus o Minibus"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {dbVehicles?.map(v => (
                            <SelectItem key={v.id} value={String(v.id)}>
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
                      <FormLabel>Cliente / Contrato</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-primary/20 bg-white"><SelectValue placeholder="Seleccionar" /></SelectTrigger></FormControl>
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
                  <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem><FormLabel>Kilometraje Actual</FormLabel><FormControl><Input type="number" className="h-12" placeholder="Ingrese KM" {...field} /></FormControl></FormItem> )} />
                  <FormField control={form.control} name="lastMaintenanceDate" render={({ field }) => ( <FormItem><FormLabel>Última Mantención</FormLabel><FormControl><Input type="date" className="h-12" {...field} /></FormControl></FormItem> )} />
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} className="h-14 px-12 text-lg font-bold rounded-xl shadow-xl bg-primary text-white hover:scale-105 transition-transform">
                {isSubmitting && <Loader className="mr-2 h-5 w-5 animate-spin" />}
                ENVIAR INSPECCIÓN
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
