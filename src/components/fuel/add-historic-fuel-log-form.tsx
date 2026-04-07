'use client';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { History, Save, Loader2 } from 'lucide-react';
import { addFuelLog } from '@/lib/fuel-actions';

export function AddHistoricFuelLogForm({ open, onOpenChange, vehicle, onLogAdded, trigger }: any) {
  const { toast } = useToast();
  const db = useFirestore();
  const form = useForm({ defaultValues: { date: '', time: '12:00', mileage: 0, liters: 0, pricePerLiter: 0 } });

  useEffect(() => { if (open) form.reset(); }, [open, form]);

  async function onSubmit(values: any) {
    if (!db || !vehicle) return;
    try {
      await addFuelLog(db, vehicle.id, values);
      toast({ title: "CARGA REGISTRADA EXITOSAMENTE" });
      onLogAdded();
      onOpenChange(false);
      window.location.reload(); 
    } catch (e: any) { toast({ variant: "destructive", title: "ERROR", description: e.message }); }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="border-t-8 border-t-orange-600">
        <DialogHeader>
          <DialogTitle className="uppercase font-black flex gap-2"><History /> Carga Histórica</DialogTitle>
          <DialogDescription>Ingrese los datos del ticket de combustible anterior.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="date" render={({ field }) => ( <FormItem><FormLabel>Fecha</FormLabel><Input type="date" {...field} /></FormItem> )} />
                <FormField control={form.control} name="time" render={({ field }) => ( <FormItem><FormLabel>Hora</FormLabel><Input type="time" {...field} /></FormItem> )} />
             </div>
             <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem><FormLabel>Kilometraje</FormLabel><Input type="number" {...field} /></FormItem> )} />
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="liters" render={({ field }) => ( <FormItem><FormLabel>Litros</FormLabel><Input type="number" step="0.01" {...field} /></FormItem> )} />
             </div>
             <Button type="submit" disabled={form.formState.isSubmitting} className="w-full bg-orange-700 h-12 uppercase font-black text-white shadow-lg">
                {form.formState.isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" />} 
                Confirmar Registro
             </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}