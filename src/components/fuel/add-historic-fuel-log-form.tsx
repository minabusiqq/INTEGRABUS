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
import { addFuelLog } from '@/lib/fuel-actions';
import { getVehicleDisplayName } from '@/lib/utils';
import { useEffect } from 'react';

const formSchema = z.object({
  date: z.string().min(1, 'La fecha es requerida.'),
  time: z.string().min(1, 'La hora es requerida.'),
  mileage: z.coerce.number().min(1, 'El kilometraje es requerido.'),
  liters: z.coerce.number().min(0.01, 'Los litros deben ser mayores a 0.'),
  pricePerLiter: z.coerce.number().optional(),
});

interface AddHistoricFuelLogFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vehicle: Vehicle | null | undefined;
    onLogAdded: () => void;
    trigger: React.ReactNode;
}

export function AddHistoricFuelLogForm({ open, onOpenChange, vehicle, onLogAdded, trigger }: AddHistoricFuelLogFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: '',
      time: '00:00',
      mileage: 0,
      liters: 0,
      pricePerLiter: 0,
    },
  });
  
  useEffect(() => {
    if (open) {
      const now = new Date();
      form.reset({
        date: now.toISOString().split('T')[0],
        time: now.toTimeString().slice(0,5),
        mileage: 0,
        liters: 0,
        pricePerLiter: 0,
      });
    }
  }, [open, form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !vehicle) return;

    try {
      await addFuelLog(firestore, vehicle.id, { 
        date: values.date,
        time: values.time,
        mileage: values.mileage,
        liters: values.liters,
        pricePerLiter: values.pricePerLiter || 0,
      });
      toast({
        title: 'Carga Histórica Registrada',
        description: `Se ha guardado la carga para el ${getVehicleDisplayName(vehicle)}. El historial ha sido recalculado.`,
      });
      onLogAdded();
    } catch (error: any) {
      console.error(error);
      if (error.message.includes('debe ser mayor') || error.message.includes('debe ser menor')) {
        form.setError('mileage', { type: 'manual', message: error.message });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error al Guardar',
          description: error.message || 'No se pudo registrar la carga de combustible.',
        });
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Carga de Combustible Anterior</DialogTitle>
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
                    <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Fecha</FormLabel>
                        <FormControl>
                            <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Hora</FormLabel>
                        <FormControl>
                            <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                <FormField
                control={form.control}
                name="mileage"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Kilometraje en esa Fecha</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="Ej: 150200" {...field} />
                    </FormControl>
                    <p className='text-xs text-muted-foreground pt-1'>El sistema validará el kilometraje contra los registros anterior y posterior a esta fecha.</p>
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
