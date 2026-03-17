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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { Loader } from 'lucide-react';
import type { Vehicle } from '@/lib/types';
import { addFuelLog, getLastMileage } from '@/lib/fuel-actions';
import { getVehicleDisplayName } from '@/lib/utils';
import { useEffect, useState } from 'react';

const formSchema = z.object({
  date: z.string().min(1, 'La fecha es requerida.'),
  time: z.string().min(1, 'La hora es requerida.'),
  mileage: z.coerce.number().min(1, 'El kilometraje es requerido.'),
  liters: z.coerce.number().min(0.01, 'Los litros deben ser mayores a 0.'),
  pricePerLiter: z.coerce.number().optional(),
});

interface AddCurrentFuelLogFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vehicle: Vehicle | null | undefined;
    onLogAdded: () => void;
    trigger: React.ReactNode;
}

export function AddCurrentFuelLogForm({ open, onOpenChange, vehicle, onLogAdded, trigger }: AddCurrentFuelLogFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [lastMileage, setLastMileage] = useState<number | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: '',
      time: '',
      mileage: 0,
      liters: 0,
      pricePerLiter: 0,
    },
  });

  useEffect(() => {
    if (open && vehicle && firestore) {
      const now = new Date();
      form.reset({ 
        date: now.toISOString().split('T')[0],
        time: now.toTimeString().slice(0,5),
        mileage: 0, 
        liters: 0, 
        pricePerLiter: 0 
      });
      getLastMileage(firestore, vehicle.id).then(setLastMileage);
    }
  }, [open, vehicle, firestore, form]);


  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !vehicle) return;
    
    if (lastMileage && values.mileage <= lastMileage) {
      form.setError('mileage', {
        type: 'manual',
        message: `El kilometraje debe ser mayor que el último registrado (${lastMileage.toLocaleString('es-CL')} km).`,
      });
      return;
    }

    try {
      await addFuelLog(firestore, vehicle.id, { 
        ...values,
      });
      toast({
        title: 'Carga de Combustible Registrada',
        description: `Se ha guardado la carga para el ${getVehicleDisplayName(vehicle)}.`,
      });
      onLogAdded();
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: error.message || 'No se pudo registrar la carga de combustible.',
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Carga de Combustible Actual</DialogTitle>
           {vehicle && (
            <DialogDescription>
                Para el vehículo <span className='font-semibold'>{getVehicleDisplayName(vehicle)} ({vehicle.licensePlate})</span>
            </DialogDescription>
          )}
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <div className="space-y-4 rounded-md border p-4">
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="date" render={({ field }) => ( <FormItem> <FormLabel>Fecha</FormLabel> <FormControl><Input type="date" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name="time" render={({ field }) => ( <FormItem> <FormLabel>Hora</FormLabel> <FormControl><Input type="time" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
                <FormField
                control={form.control}
                name="mileage"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Kilometraje Actual</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="Ej: 150200" {...field} />
                    </FormControl>
                    {lastMileage && <p className='text-xs text-muted-foreground pt-1'>Último kilometraje: {lastMileage.toLocaleString('es-CL')} km</p>}
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="liters"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Litros Cargados</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.01" placeholder="Ej: 85.5" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="pricePerLiter"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Precio por Litro (Opcional)</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.1" placeholder="Ej: 1250.5" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <DialogFooter className='sm:justify-between'>
                <DialogClose asChild>
                    <Button variant="outline" type="button">Cancelar</Button>
                </DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                    Guardar Carga
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
