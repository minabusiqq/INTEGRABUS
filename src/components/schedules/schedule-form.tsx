'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { addSchedule, updateSchedule } from '@/lib/schedules';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Loader } from 'lucide-react';
import type { Driver, ServiceSchedule, Vehicle } from '@/lib/types';
import { getVehicleDisplayName } from '@/lib/utils';
import { useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

const formSchema = z.object({
    date: z.string().min(1, 'La fecha es requerida.'),
    timeAtBase: z.string().min(1, 'La hora en base es requerida.'),
    timeAtPosition: z.string().min(1, 'La hora de postura es requerida.'),
    serviceStartTime: z.string().min(1, 'La hora de inicio es requerida.'),
    estimatedArrivalTime: z.string().min(1, 'La hora estimada de llegada es requerida.'),
    origin: z.string().min(1, 'El origen es requerido.'),
    destination: z.string().min(1, 'El destino es requerido.'),
    intermediateStops: z.string().optional(),
    serviceDescription: z.string().min(1, 'La descripción del servicio es requerida.'),
    client: z.string().min(1, 'El cliente es requerido.'),
    spotServiceDetails: z.string().optional(),
    vehicleId: z.string().min(1, 'El vehículo es requerido.'),
    driver1Id: z.string().min(1, 'El conductor principal es requerido.'),
    driver2Id: z.string().optional(),
    status: z.enum(['Programado', 'Confirmado', 'En Curso', 'En Ruta', 'Completado', 'Cancelado', 'Retrasado']),
});

type ScheduleFormValues = z.infer<typeof formSchema>;

interface ScheduleFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    drivers: Driver[];
    vehicles: Vehicle[];
    schedule?: ServiceSchedule; // Optional prop for editing
    onScheduleAdded: () => void;
    trigger: React.ReactNode;
}

export function ScheduleForm({ open, onOpenChange, drivers, vehicles, schedule, onScheduleAdded, trigger }: ScheduleFormProps) {
    const firestore = useFirestore();
    const { toast } = useToast();

    const form = useForm<ScheduleFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            date: '',
            timeAtBase: '',
            timeAtPosition: '',
            serviceStartTime: '',
            estimatedArrivalTime: '',
            origin: '',
            destination: '',
            intermediateStops: '',
            serviceDescription: '',
            client: '',
            spotServiceDetails: '',
            vehicleId: '',
            driver1Id: '',
            driver2Id: 'none',
            status: 'Programado',
        },
    });
    
    useEffect(() => {
        if (schedule) {
            form.reset({
                ...schedule,
                driver2Id: schedule.driver2Id || 'none'
            });
        } else {
             form.reset({
                date: '',
                timeAtBase: '',
                timeAtPosition: '',
                serviceStartTime: '',
                estimatedArrivalTime: '',
                origin: '',
                destination: '',
                intermediateStops: '',
                serviceDescription: '',
                client: '',
                spotServiceDetails: '',
                vehicleId: '',
                driver1Id: '',
                driver2Id: 'none',
                status: 'Programado',
            });
        }
    }, [schedule, form, open]);

    const { isSubmitting } = form.formState;
    const clientValue = form.watch('client');
    const driver1Value = form.watch('driver1Id');


    async function onSubmit(values: ScheduleFormValues) {
        if (!firestore) return;
        try {
            if (schedule?.id) {
                await updateSchedule(firestore, schedule.id, values);
                 toast({
                    title: 'Servicio Actualizado',
                    description: 'El servicio ha sido actualizado exitosamente.',
                });
            } else {
                await addSchedule(firestore, values);
                toast({
                    title: 'Servicio Programado',
                    description: 'El nuevo servicio ha sido guardado exitosamente.',
                });
            }
            onScheduleAdded(); // This will close the form and refresh the list
        } catch (error) {
            console.error('Error al guardar el servicio:', error);
            toast({
                variant: 'destructive',
                title: 'Error al Guardar',
                description: 'No se pudo guardar el servicio programado.',
            });
        }
    }
    
    const title = schedule ? 'Editar Servicio Programado' : 'Agendar Nuevo Servicio';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-4xl">
                 <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        Completa la información para agendar o modificar un servicio.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-h-[70vh] overflow-y-auto pr-6">
                        <Card>
                            <CardHeader><CardTitle>Horarios y Fecha</CardTitle></CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <FormField control={form.control} name="date" render={({ field }) => ( <FormItem><FormLabel>Fecha del Servicio</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="timeAtBase" render={({ field }) => ( <FormItem><FormLabel>Hora en Base</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="timeAtPosition" render={({ field }) => ( <FormItem><FormLabel>Hora Postura</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="serviceStartTime" render={({ field }) => ( <FormItem><FormLabel>Inicio de Servicio</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="estimatedArrivalTime" render={({ field }) => ( <FormItem><FormLabel>Hora Estimada Llegada</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle>Detalles del Servicio</CardTitle></CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="origin" render={({ field }) => ( <FormItem><FormLabel>Origen</FormLabel><FormControl><Input placeholder="Ej: Base Minabus, Iquique" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="destination" render={({ field }) => ( <FormItem><FormLabel>Destino</FormLabel><FormControl><Input placeholder="Ej: Faena Minera Collahuasi" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="intermediateStops" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Paradas Intermedias (Opcional)</FormLabel><FormControl><Textarea placeholder="Detalle las paradas si aplica" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                <FormField control={form.control} name="serviceDescription" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Servicio</FormLabel><FormControl><Input placeholder="Ej: Traslado de personal turno noche" {...field} /></FormControl><FormMessage /></FormItem> )} />
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader><CardTitle>Asignación de Recursos</CardTitle></CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <FormField control={form.control} name="client" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Cliente</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Seleccione un cliente" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="PYB">PYB</SelectItem>
                                                <SelectItem value="TECK (SERVICIOS)">TECK (SERVICIOS)</SelectItem>
                                                <SelectItem value="TECMACH">TECMACH</SelectItem>
                                                <SelectItem value="BHP">BHP</SelectItem>
                                                <SelectItem value="SERVICIO SPOT">SERVICIO SPOT</SelectItem>
                                                <SelectItem value="RESITER">RESITER</SelectItem>
                                                <SelectItem value="ZIUR">ZIUR</SelectItem>
                                                <SelectItem value="COLLAHUASI">COLLAHUASI</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                {clientValue === 'SERVICIO SPOT' && (
                                    <FormField control={form.control} name="spotServiceDetails" render={({ field }) => ( <FormItem className="lg:col-span-2"><FormLabel>Detalles del Servicio Spot</FormLabel><FormControl><Input placeholder="Ingrese los detalles del servicio spot" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                )}
                                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <FormField control={form.control} name="vehicleId" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Vehículo</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Seleccione un vehículo" /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{getVehicleDisplayName(v)} ({v.licensePlate})</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                    <FormField control={form.control} name="driver1Id" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Conductor Principal</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Seleccione un conductor" /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    {drivers.map(d => <SelectItem key={d.id} value={d.id}>{d.fullName} | {d.rut}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                    <FormField control={form.control} name="driver2Id" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Conductor 2 (Opcional)</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Seleccione un conductor" /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    <SelectItem value="none">Ninguno</SelectItem>
                                                    {drivers.filter(d => d.id !== driver1Value).map(d => <SelectItem key={d.id} value={d.id}>{d.fullName} | {d.rut}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>
                                <FormField
                                  control={form.control}
                                  name="status"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Estado del Servicio</FormLabel>
                                      <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Seleccione un estado" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          <SelectItem value="Programado">Programado</SelectItem>
                                          <SelectItem value="Confirmado">Confirmado</SelectItem>
                                          <SelectItem value="En Curso">En Curso</SelectItem>
                                          <SelectItem value="En Ruta">En Ruta</SelectItem>
                                          <SelectItem value="Retrasado">Retrasado</SelectItem>
                                          <SelectItem value="Completado">Completado</SelectItem>
                                          <SelectItem value="Cancelado">Cancelado</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                            </CardContent>
                        </Card>
                        <DialogFooter className="pt-4">
                            <DialogClose asChild>
                                <Button type="button" variant="outline">Cancelar</Button>
                            </DialogClose>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                                {schedule ? 'Actualizar Servicio' : 'Guardar Programación'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
