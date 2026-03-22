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
import { useFirestore } from '@/firebase';
import { getVehicleDisplayName } from '@/lib/utils';

// DATOS ESTÁTICOS - AISLAMIENTO TOTAL DEL MÓDULO CONDUCTORES
const STATIC_DRIVERS = [
    { id: '12.395.920-5', fullName: 'LIDIA SUSANA ALMENDARES MERCADO', rut: '12.395.920-5' },
    { id: '10.290.262-9', fullName: 'ERNESTO SIMON GOMEZ MAMANI', rut: '10.290.262-9' },
    { id: '14.103.703-k', fullName: 'JAVIER ISAIAS FIGUEROA ZARATE', rut: '14.103.703-k' },
    { id: '12.436.101-k', fullName: 'JUAN ARNOLDO LECAROS GALVEZ', rut: '12.436.101-k' },
    { id: '9.927.173-6', fullName: 'LUIS SEGUNDO ARAYA FRITIS', rut: '9.927.173-6' },
    { id: '6.590.682-1', fullName: 'GUILLERMO RICARDO BRAVO GODOY', rut: '6.590.682-1' },
    { id: '6.088.942-2', fullName: 'MARIO OLGUIN MARTINEZ', rut: '6.088.942-2' },
    { id: '10.631.154-4', fullName: 'MARCELO ISMAEL OTAIZA VARAS', rut: '10.631.154-4' },
    { id: '7.488.223-4', fullName: 'CARLOS RODOLFO VALENZUELA SEURA', rut: '7.488.223-4' },
    { id: '11.821.831-0', fullName: 'JOHN ALEX ANGULO GONZALEZ', rut: '11.821.831-0' },
];

// DATOS ESTÁTICOS - AISLAMIENTO TOTAL DEL MÓDULO FLOTA (CONTRATO B101-M102)
const STATIC_FLEET = [
    { id: 'B101', busNumber: 'B101', licensePlate: 'VFKZ32', type: 'Bus' },
    { id: 'B102', busNumber: 'B102', licensePlate: 'VFKZ29', type: 'Bus' },
    { id: 'B103', busNumber: 'B103', licensePlate: 'VPHT98', type: 'Bus' },
    { id: 'B104', busNumber: 'B104', licensePlate: 'VPHV27', type: 'Bus' },
    { id: 'B105', busNumber: 'B105', licensePlate: 'TPBG57', type: 'Bus' },
    { id: 'M101', busNumber: 'M101', licensePlate: 'VCFJ74', type: 'Minibus' },
    { id: 'M102', busNumber: 'M102', licensePlate: 'VCFJ73', type: 'Minibus' },
];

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
      const driver = STATIC_DRIVERS.find(d => d.id === values.driverId);
      const vehicle = STATIC_FLEET.find(v => v.id === values.vehicleId);

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'Error de Datos', description: 'Selección no válida.' });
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
      toast({ variant: 'destructive', title: 'Error al enviar el formulario' });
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
            Inspección Pre-Uso de Vehículos. Complete todos los campos requeridos para el control de seguridad.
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-primary/20">
                            <SelectValue placeholder="Selecciona un bus" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATIC_FLEET.map(v => (
                            <SelectItem key={v.id} value={v.id}>
                                {getVehicleDisplayName(v.busNumber)} | {v.licensePlate}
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-primary/20">
                            <SelectValue placeholder="Selecciona conductor" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATIC_DRIVERS.map(d => (
                            <SelectItem key={d.id} value={d.id}>{d.fullName}</SelectItem>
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
              <Button type="submit" disabled={isSubmitting} className="h-14 px-12 text-lg font-bold rounded-xl shadow-xl hover:scale-105 transition-transform bg-primary text-white">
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
