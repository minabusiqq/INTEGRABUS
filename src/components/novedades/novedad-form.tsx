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
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import type { Driver, Vehicle, NovedadFormData, NovedadStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { addNovedad } from '@/lib/novedades';
import { Loader, Calendar as CalendarIcon } from 'lucide-react';
import { getVehicleDisplayName } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';


const novedadFormSchema = z.object({
  type: z.enum(['incidente', 'falla_mecanica'], { required_error: 'Debe seleccionar un tipo de novedad.' }),
  incidentTimestamp: z.date({ required_error: 'La fecha del incidente es requerida.' }),
  vehicleId: z.string().min(1, 'Debe seleccionar un vehículo.'),
  driverId: z.string().min(1, 'Debe seleccionar un conductor.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  severity: z.enum(['alto_potencial', 'leve']).optional(),
  conductorRelato: z.string().optional(),
});

type NovedadFormValues = z.infer<typeof novedadFormSchema>;

export function NovedadForm() {
    const firestore = useFirestore();
    const { user } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    const driversQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null, [firestore]);
    const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

    const vehiclesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null, [firestore]);
    const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

    const form = useForm<NovedadFormValues>({
        resolver: zodResolver(novedadFormSchema),
        defaultValues: {
            type: undefined,
            incidentTimestamp: undefined,
            vehicleId: '',
            driverId: '',
            description: '',
        },
    });
    
    // Set the date on the client side to avoid hydration mismatch
    useEffect(() => {
        form.setValue('incidentTimestamp', new Date());
    }, [form]);

    const novedadType = form.watch('type');

    async function onSubmit(values: NovedadFormValues) {
        if (!firestore || !user) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se ha podido conectar con el sistema.' });
            return;
        }

        const vehicle = vehicles?.find(v => v.id === values.vehicleId);
        const driver = drivers?.find(d => d.id === values.driverId);
        if (!vehicle || !driver) {
            toast({ variant: 'destructive', title: 'Error de datos', description: 'Vehículo o conductor no válido.' });
            return;
        }
        
        let status: NovedadStatus;
        if(values.type === 'incidente') {
            if(!values.severity) {
                form.setError('severity', { message: 'La severidad es obligatoria para incidentes.'});
                return;
            }
            status = (values.severity === 'alto_potencial' ? 'alerta_roja' : 'alerta_amarilla') as NovedadStatus;
        } else { // falla_mecanica
            if(!values.conductorRelato) {
                form.setError('conductorRelato', { message: 'El relato del conductor es obligatorio para fallas.'});
                return;
            }
            status = 'registro_de_falla' as NovedadStatus;
        }

        const data: NovedadFormData = {
            type: values.type,
            status: status,
            createdBy: user.uid,
            incidentTimestamp: Timestamp.fromDate(values.incidentTimestamp),
            vehicleId: values.vehicleId,
            driver1Id: values.driverId,
            description: values.description,
            vehicleBusNumber: vehicle.busNumber,
            vehicleLicensePlate: vehicle.licensePlate,
            driver1Name: driver.fullName,
            ...(values.type === 'incidente' && { severity: values.severity! }),
            ...(values.type === 'falla_mecanica' && { conductorRelato: values.conductorRelato! }),
        };

        try {
            const novedadId = await addNovedad(firestore, data);
            toast({ title: 'Novedad Registrada', description: 'El caso ha sido creado con éxito.'});
            router.push(`/novedades/${novedadId}`);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    }


    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Tipo y Fecha de la Novedad</CardTitle>
                        <CardDescription>Selecciona el tipo de evento y cuándo ocurrió.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Seleccionar tipo..." /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="incidente">Incidente (Seguridad)</SelectItem>
                                            <SelectItem value="falla_mecanica">Pana / Falla Mecánica</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="incidentTimestamp"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Fecha y Hora del Incidente</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {field.value ? format(field.value, "dd MMMM, yyyy HH:mm", { locale: es }) : <span>Selecciona una fecha</span>}
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={(date) => date > new Date()}
                                                initialFocus
                                            />
                                            <div className="p-2 border-t border-border">
                                                <Input
                                                type="time"
                                                value={field.value ? format(field.value, 'HH:mm') : ''}
                                                onChange={(e) => {
                                                    const time = e.target.value.split(':');
                                                    const hours = parseInt(time[0], 10);
                                                    const minutes = parseInt(time[1], 10);
                                                    const newDate = new Date(field.value || new Date());
                                                    newDate.setHours(hours, minutes);
                                                    field.onChange(newDate);
                                                }}
                                                />
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                {novedadType && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalles de la Novedad</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField control={form.control} name="vehicleId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Vehículo Involucrado</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingVehicles}>
                                        <FormControl><SelectTrigger><SelectValue placeholder={isLoadingVehicles ? "Cargando..." : "Seleccionar vehículo"} /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {vehicles?.map(v => <SelectItem key={v.id} value={v.id}>{getVehicleDisplayName(v)} ({v.licensePlate})</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="driverId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Conductor a Cargo</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingDrivers}>
                                        <FormControl><SelectTrigger><SelectValue placeholder={isLoadingDrivers ? "Cargando..." : "Seleccionar conductor"} /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {drivers?.map(d => <SelectItem key={d.id} value={d.id}>{d.fullName}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            {novedadType === 'incidente' && (
                                <FormField control={form.control} name="severity" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Severidad del Incidente</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Seleccionar severidad..." /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="alto_potencial">Alto Potencial</SelectItem>
                                                <SelectItem value="leve">Leve</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            )}
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descripción Detallada del Evento</FormLabel>
                                    <FormControl><Textarea rows={5} placeholder="Describe qué, cómo, cuándo y dónde ocurrió..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            {novedadType === 'falla_mecanica' && (
                                <FormField control={form.control} name="conductorRelato" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Relato del Conductor</FormLabel>
                                        <FormControl><Textarea rows={3} placeholder="Describe la falla desde la perspectiva del conductor..." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            )}
                        </CardContent>
                    </Card>
                )}
                
                <div className="flex justify-end">
                    <Button type="submit" disabled={form.formState.isSubmitting || !novedadType}>
                        {form.formState.isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin"/>}
                        Registrar Novedad
                    </Button>
                </div>
            </form>
        </Form>
    );
}