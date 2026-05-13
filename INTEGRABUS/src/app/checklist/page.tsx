'use client';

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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';
import { collection } from 'firebase/firestore';
import type { Driver, Vehicle } from '@/lib/types';
import { getVehicleDisplayName } from '@/lib/utils';

const checklistSchema = z.object({
  vehicleId: z.string({ required_error: 'Debe seleccionar un bus.' }),
  startDate: z.string({ required_error: 'La fecha de inicio es requerida.' }),
  driverId: z.string({ required_error: 'Debe seleccionar un conductor.' }),
  contract: z.string({ required_error: 'Debe seleccionar un cliente.' }),
  fuelLevel: z.string({ required_error: 'Debe seleccionar el nivel de combustible.' }),
  endDate: z.string({ required_error: 'La fecha de término es requerida.' }),
  adblueLevel: z.string({ required_error: 'Debe seleccionar el nivel de AdBlue.' }),
  
  // Alcohol tests
  baseAlcoholTest: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  baseAlcoholTestResult: z.enum(['POSITIVO', 'NEGATIVO']).optional(),
  busAlcoholTest: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  busAlcoholTestResult: z.enum(['POSITIVO', 'NEGATIVO']).optional(),
  
  // Documentation
  circulationPermit: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  mandatoryInsurance: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  technicalRevision: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  routeCard: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  registration: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  lastMaintenanceDate: z.string({ required_error: 'La fecha es requerida.' }),
  mileage: z.string().min(1, 'El kilometraje es requerido.'),

  // Security Accessories
  driverSeatbelt: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  passengerSeatbelts: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  passengerSeatbeltsObservation: z.string().optional(),
  tachograph: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  drowsinessDetector: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  alcoholmeter: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  anchoredSeats: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  fireExtinguisher: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  armrests: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  driverSeatCondition: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),

  // Electrical System
  frontLights: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  rearLights: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  reverseAlarm: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  reverseCamera: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  interiorLights: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  
  // Mechanical System
  steering: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  windshieldWipers: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  brakes: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  tiresGoodCondition: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  tiresObservation: z.string().optional(),
  spareTire: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  
  // Structure
  windshield: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  doorsAndCabin: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),

  // Fatigue and Drowsiness
  fitToDrive: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  medication: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  noAlcohol: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  knowsWhoToInform: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  rested8Hours: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),

  // General observations
  observations: z.string().optional(),
});

type ChecklistFormValues = z.infer<typeof checklistSchema>;

const YesNoRadioGroup = ({ field, label }: { field: any, label: string }) => (
  <FormItem className="space-y-3">
    <FormLabel>{label}</FormLabel>
    <FormControl>
      <RadioGroup
        onValueChange={field.onChange}
        defaultValue={field.value}
        className="flex space-x-4"
      >
        <FormItem className="flex items-center space-x-2">
          <FormControl>
            <RadioGroupItem value="SI" />
          </FormControl>
          <FormLabel className="font-normal">Sí</FormLabel>
        </FormItem>
        <FormItem className="flex items-center space-x-2">
          <FormControl>
            <RadioGroupItem value="NO" />
          </FormControl>
          <FormLabel className="font-normal">No</FormLabel>
        </FormItem>
      </RadioGroup>
    </FormControl>
    <FormMessage />
  </FormItem>
);


export default function ChecklistPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const driversQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'drivers') : null), [firestore]);
  const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

  const vehiclesQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'vehicles') : null), [firestore]);
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);


  const sortedVehicles = useMemo(() => {
    if (!vehicles) return [];
    const order = ['B101', 'B102', 'B103', 'B104', 'B105', 'M101', 'M102'];
    return [...vehicles].sort((a, b) => {
      const indexA = order.indexOf(a.busNumber);
      const indexB = order.indexOf(b.busNumber);
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.busNumber.localeCompare(b.busNumber, undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [vehicles]);
  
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
      baseAlcoholTest: undefined,
      baseAlcoholTestResult: 'NEGATIVO',
      busAlcoholTest: undefined,
      busAlcoholTestResult: 'NEGATIVO',
      circulationPermit: undefined,
      mandatoryInsurance: undefined,
      technicalRevision: undefined,
      routeCard: undefined,
      registration: undefined,
      lastMaintenanceDate: '',
      mileage: '',
      driverSeatbelt: undefined,
      passengerSeatbelts: undefined,
      passengerSeatbeltsObservation: '',
      tachograph: undefined,
      drowsinessDetector: undefined,
      alcoholmeter: undefined,
      anchoredSeats: undefined,
      fireExtinguisher: undefined,
      armrests: undefined,
      driverSeatCondition: undefined,
      frontLights: undefined,
      rearLights: undefined,
      reverseAlarm: undefined,
      reverseCamera: undefined,
      interiorLights: undefined,
      steering: undefined,
      windshieldWipers: undefined,
      brakes: undefined,
      tiresGoodCondition: undefined,
      tiresObservation: '',
      spareTire: undefined,
      windshield: undefined,
      doorsAndCabin: undefined,
      fitToDrive: undefined,
      medication: undefined,
      noAlcohol: undefined,
      knowsWhoToInform: undefined,
      rested8Hours: undefined,
      observations: '',
    },
  });

  const { isSubmitting } = form.formState;

  const baseAlcoholTestValue = form.watch('baseAlcoholTest');
  const busAlcoholTestValue = form.watch('busAlcoholTest');
  const tiresGoodConditionValue = form.watch('tiresGoodCondition');
  const medicationValue = form.watch('medication');

  async function onSubmit(values: ChecklistFormValues) {
    if (!firestore) {
        toast({
            variant: 'destructive',
            title: 'Error de Sistema',
            description: 'No se puede conectar con la base de datos.',
        });
        return;
    }

    try {
      const driver = drivers?.find(d => d.id === values.driverId);
      const vehicle = vehicles?.find(v => v.id === values.vehicleId);

      if (!driver || !vehicle) {
        toast({
            variant: 'destructive',
            title: 'Error de Datos',
            description: 'El conductor o vehículo seleccionado no es válido.',
        });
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

      toast({
        title: 'Checklist Enviado',
        description: 'Tu checklist ha sido enviado para aprobación.',
      });
      
      router.push(`/checklist/${checklistId}`);

    } catch (error) {
      console.error('Error enviando checklist:', error);
      toast({
        variant: 'destructive',
        title: 'Error al Enviar',
        description: 'No se pudo enviar el checklist. Por favor, inténtalo de nuevo.',
      });
    }
  }

  return (
    <div className="flex flex-col flex-grow items-center justify-center bg-gray-50 dark:bg-gray-800 p-4">
      <div className="w-full max-w-4xl py-8">
        <div className="mb-8 flex flex-col items-center text-center">
            <h1 className="mt-4 text-4xl font-bold tracking-tight">
                <span style={{color: '#36a9e1'}}>Integra</span><span style={{color: '#808285'}}>bus</span>
            </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl" style={{color: '#808285'}}>
            En Minabus, la seguridad sube primero. Por ello, le invitamos a completar el Formulario de Inspección Pre-Uso correspondiente a los vehículos de nuestra flota.
            <br />
            Por favor, rellene todos los campos solicitados y marque las casillas que apliquen para verificar el estado integral del vehículo y del conductor.
            Su colaboración es fundamental para mantener nuestro estándar de excelencia operacional y reforzar nuestro principal valor: la seguridad.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Información del Viaje</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <FormField
                  control={form.control}
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número de Bus</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingVehicles}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingVehicles ? "Cargando..." : "Selecciona un bus"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sortedVehicles.map(v => (
                            <SelectItem key={v.id} value={v.id}>{getVehicleDisplayName({busNumber: v.busNumber, vehicleType: v.vehicleType as any})} | {v.licensePlate}</SelectItem>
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
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingDrivers}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingDrivers ? "Cargando..." : "Selecciona un conductor"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {drivers?.map(d => (
                            <SelectItem key={d.id} value={d.id}>{d.fullName} | {d.rut}</SelectItem>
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
                      <FormLabel>Cliente</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un cliente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           <SelectItem value="PYB">PYB</SelectItem>
                           <SelectItem value="TECK (SERVICIOS)">TECK (SERVICIOS)</SelectItem>
                           <SelectItem value="SERVICIO SPOT">SERVICIO SPOT</SelectItem>
                           <SelectItem value="TECMACH">TECMACH</SelectItem>
                           <SelectItem value="BHP">BHP</SelectItem>
                           <SelectItem value="RESITER">RESITER</SelectItem>
                           <SelectItem value="ZIUR">ZIUR</SelectItem>
                           <SelectItem value="COLLAHUASI">COLLAHUASI</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de Inicio</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de Término</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="fuelLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Combustible</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Nivel de combustible" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">0</SelectItem>
                          <SelectItem value="1/4">1/4</SelectItem>
                          <SelectItem value="1/2">1/2</SelectItem>
                          <SelectItem value="3/4">3/4</SelectItem>
                          <SelectItem value="FULL">Full</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="adblueLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>AdBlue</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Nivel de AdBlue" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">0</SelectItem>
                          <SelectItem value="1/4">1/4</SelectItem>
                          <SelectItem value="1/2">1/2</SelectItem>
                          <SelectItem value="3/4">3/4</SelectItem>
                          <SelectItem value="FULL">Full</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Pruebas de Alcohol y Drogas</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className='space-y-4 rounded-md border p-4'>
                        <FormField control={form.control} name="baseAlcoholTest" render={({ field }) => (<YesNoRadioGroup field={field} label="1.- ¿Realizó la prueba de alcohol y drogas al llegar a base de MINABUS?" />)} />
                        {baseAlcoholTestValue === 'SI' && (
                            <FormField control={form.control} name="baseAlcoholTestResult" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Resultado de su Test</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="POSITIVO">Positivo</SelectItem>
                                            <SelectItem value="NEGATIVO">Negativo</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        )}
                    </div>
                    <div className='space-y-4 rounded-md border p-4'>
                        <FormField control={form.control} name="busAlcoholTest" render={({ field }) => (<YesNoRadioGroup field={field} label="2.- ¿Realizó el test de alcohol incorporado en el bus o minibus?" />)} />
                        {busAlcoholTestValue === 'SI' && (
                            <FormField control={form.control} name="busAlcoholTestResult" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Resultado de su Test</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="POSITIVO">Positivo</SelectItem>
                                            <SelectItem value="NEGATIVO">Negativo</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        )}
                    </div>
                </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>A. Documentación e Información General</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="circulationPermit" render={({ field }) => (<YesNoRadioGroup field={field} label="1- Permiso de Circulación" />)} />
                 <FormField control={form.control} name="mandatoryInsurance" render={({ field }) => (<YesNoRadioGroup field={field} label="2- Seguro Obligatorio" />)} />
                 <FormField control={form.control} name="technicalRevision" render={({ field }) => (<YesNoRadioGroup field={field} label="3- Revisión Técnica" />)} />
                 <FormField control={form.control} name="routeCard" render={({ field }) => (<YesNoRadioGroup field={field} label="4- Cartón de Recorrido" />)} />
                 <FormField control={form.control} name="registration" render={({ field }) => (<YesNoRadioGroup field={field} label="5- Registro de Inscripción" />)} />
                 <FormField control={form.control} name="lastMaintenanceDate" render={({ field }) => (
                    <FormItem>
                        <FormLabel>6- Fecha Última Mantención</FormLabel>
                        <FormControl><Input type="date" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                 )} />
                 <FormField control={form.control} name="mileage" render={({ field }) => (
                    <FormItem>
                        <FormLabel>7- Kilometraje</FormLabel>
                        <FormControl><Input type="number" placeholder='Ingrese kilometraje' {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                 )} />
              </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>B. Accesorios de Seguridad</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <FormField control={form.control} name="driverSeatbelt" render={({ field }) => (<YesNoRadioGroup field={field} label="8- Cinturón de Seguridad Conductor ¿Buen Estado?" />)} />
                    <div className="space-y-4 rounded-md border p-4 md:col-span-2">
                         <FormField control={form.control} name="passengerSeatbelts" render={({ field }) => (<YesNoRadioGroup field={field} label="9- Cinturones de Seguridad de Pasajeros ¿Buen Estado?" />)} />
                        <FormField
                        control={form.control}
                        name="passengerSeatbeltsObservation"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Si existe uno en mal estado, informar:</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="Ej: Asiento 14, cinturón no engancha." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    </div>
                    <FormField control={form.control} name="tachograph" render={({ field }) => (<YesNoRadioGroup field={field} label="10- Tacógrafo ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="drowsinessDetector" render={({ field }) => (<YesNoRadioGroup field={field} label="11- Tercer Ojo (Somnolencia) ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="alcoholmeter" render={({ field }) => (<YesNoRadioGroup field={field} label="12- Dispositivo Alcoholímetro ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="anchoredSeats" render={({ field }) => (<YesNoRadioGroup field={field} label="13- Asientos Anclados ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="fireExtinguisher" render={({ field }) => (<YesNoRadioGroup field={field} label="14- Extintor Manual ¿Buen Estado y Presente?" />)} />
                    <FormField control={form.control} name="armrests" render={({ field }) => (<YesNoRadioGroup field={field} label="15- Apoya Brazos ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="driverSeatCondition" render={({ field }) => (<YesNoRadioGroup field={field} label="16- Asiento del Conductor ¿Adecuadas Condiciones?" />)} />
                </CardContent>
            </Card>

             <Card>
              <CardHeader>
                <CardTitle>C. Sistema Eléctrico</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="frontLights" render={({ field }) => (<YesNoRadioGroup field={field} label="17- ¿Luces e Intermitentes Delanteros Buen Estado?" />)} />
                 <FormField control={form.control} name="rearLights" render={({ field }) => (<YesNoRadioGroup field={field} label="18- ¿Luces e Intermitentes Traseros Buen Estado?" />)} />
                 <FormField control={form.control} name="reverseAlarm" render={({ field }) => (<YesNoRadioGroup field={field} label="19- ¿Alarma de Retroceso Buen Estado?" />)} />
                 <FormField control={form.control} name="reverseCamera" render={({ field }) => (<YesNoRadioGroup field={field} label="20- ¿Cámara de Retroceso Buen Estado?" />)} />
                 <FormField control={form.control} name="interiorLights" render={({ field }) => (<YesNoRadioGroup field={field} label="21- ¿Luces Interiores Pasillos Buen Estado?" />)} />
              </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>D. Sistema Mecánico</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <FormField control={form.control} name="steering" render={({ field }) => (<YesNoRadioGroup field={field} label="22- Dirección (Juego) ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="windshieldWipers" render={({ field }) => (<YesNoRadioGroup field={field} label="23- Limpia Parabrisas ¿Buen Estado?" />)} />
                    <FormField control={form.control} name="brakes" render={({ field }) => (<YesNoRadioGroup field={field} label="24- Frenos (Eficiencia) ¿Buen Estado?" />)} />
                    <div className="space-y-4 rounded-md border p-4 md:col-span-2">
                         <FormField control={form.control} name="tiresGoodCondition" render={({ field }) => (<YesNoRadioGroup field={field} label="25- Neumáticos ¿Están en buen estado?" />)} />
                        {tiresGoodConditionValue === 'NO' && (
                            <FormField
                            control={form.control}
                            name="tiresObservation"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Si no están en buen estado, informar:</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Ej: Neumático delantero izquierdo con desgaste irregular." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                            />
                        )}
                    </div>
                     <FormField control={form.control} name="spareTire" render={({ field }) => (<YesNoRadioGroup field={field} label="26- Rueda de Repuesto" />)} />
                </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>E. Estructura</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="windshield" render={({ field }) => (<YesNoRadioGroup field={field} label="27- Parabrisas (¿Obstruye visión?) ¿Buen Estado?" />)} />
                 <FormField control={form.control} name="doorsAndCabin" render={({ field }) => (<YesNoRadioGroup field={field} label="28- ¿Puertas y Cabina Buen Estado?" />)} />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>F. Check Fatiga y Somnolencia</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="fitToDrive" render={({ field }) => (<YesNoRadioGroup field={field} label="1- ¿Me encuentro en condiciones óptimas para conducir?" />)} />
                 
                 <FormField
                    control={form.control}
                    name="medication"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className={cn(
                          'transition-colors',
                          medicationValue === 'SI' ? 'text-red-600 font-bold' :
                          medicationValue === 'NO' ? 'text-green-600 font-bold' : ''
                        )}>
                          2- ¿He ingerido algún fármaco que me impide la conducción?
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <FormItem className="flex items-center space-x-2">
                              <FormControl>
                                <RadioGroupItem value="SI" />
                              </FormControl>
                              <FormLabel className="font-normal">Sí</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2">
                              <FormControl>
                                <RadioGroupItem value="NO" />
                              </FormControl>
                              <FormLabel className="font-normal">No</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                 <FormField control={form.control} name="noAlcohol" render={({ field }) => (<YesNoRadioGroup field={field} label="3- ¿Puedo conducir ya que no he consumido alcohol?" />)} />
                 <FormField control={form.control} name="knowsWhoToInform" render={({ field }) => (<YesNoRadioGroup field={field} label="4- ¿Tengo claro a quién informar en caso de presentar síntomas?" />)} />
                 <FormField control={form.control} name="rested8Hours" render={({ field }) => (<YesNoRadioGroup field={field} label="5- ¿He descansado mínimo 8 horas?" />)} />
              </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Observaciones Generales</CardTitle>
                    <CardDescription>Si existe un elemento en mal estado, detallar aquí.</CardDescription>
                </CardHeader>
                <CardContent>
                    <FormField
                        control={form.control}
                        name="observations"
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <Textarea placeholder="Ej: Cinturón de seguridad del asiento 5 está trabado." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </CardContent>
             </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} style={{ backgroundColor: '#36a9e1' }}>
                {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                Enviar Checklist
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
