'use client';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { Loader, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { addFuelLog } from '@/lib/fuel-actions';

export function AddCurrentFuelLogForm({ open, onOpenChange, vehicle, onLogAdded, trigger }: any) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  
  const form = useForm({
    defaultValues: { 
      date: new Date().toISOString().split('T')[0], 
      time: '12:00', 
      mileage: 0, 
      liters: 0, 
      pricePerLiter: 0 
    }
  });

  async function onSubmit(values: any) {
    if (!firestore || !vehicle) {
        toast({ variant: 'destructive', title: 'Error', description: 'Cargando base de datos...' });
        return;
    }

    try {
      // LLAMADA DIRECTA AL MOTOR SEGURO
      await addFuelLog(firestore, vehicle.id, values);
      
      toast({ title: '✅ REGISTRO EXITOSO', description: 'Los datos están sincronizados.' });
      
      onLogAdded();
      onOpenChange(false);
      
      // ELIMINAR CACHÉ: Refresca la página para ver el nuevo dato
      window.location.reload(); 

    } catch (error: any) {
      toast({ 
        variant: 'destructive', 
        title: 'FALLO DE ESCRITURA', 
        description: error.message 
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md border-t-8 border-t-blue-600">
        <DialogHeader>
          <DialogTitle className="font-black text-blue-900 uppercase">Carga de Combustible</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="date" render={({ field }) => ( <FormItem><FormLabel>Fecha</FormLabel><Input type="date" {...field} /></FormItem> )} />
                <FormField control={form.control} name="time" render={({ field }) => ( <FormItem><FormLabel>Hora</FormLabel><Input type="time" {...field} /></FormItem> )} />
             </div>
             <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem><FormLabel>KM Actual</FormLabel><Input type="number" {...field} /></FormItem> )} />
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="liters" render={({ field }) => ( <FormItem><FormLabel>Litros</FormLabel><Input type="number" step="0.01" {...field} /></FormItem> )} />
                <FormField control={form.control} name="pricePerLiter" render={({ field }) => ( <FormItem><FormLabel>Precio/L</FormLabel><Input type="number" step="0.1" {...field} /></FormItem> )} />
             </div>
             <Button type="submit" disabled={form.formState.isSubmitting} className="w-full bg-blue-900 font-bold h-14 uppercase">
                {form.formState.isSubmitting ? <Loader className="animate-spin" /> : 'Sincronizar y Guardar'}
             </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}