'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader, Save, ArrowLeft, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';

export function DriverForm({ driver }: { driver?: any }) {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      fullName: driver?.fullName || '',
      rut: driver?.rut || '',
      email: driver?.email || '',
      address: driver?.address || '',
      phone: driver?.phone || '',
      nationality: driver?.nationality || 'Chilena',
      birthDate: driver?.birthDate ? driver.birthDate.split('T')[0] : '',
      status: driver?.status || 'Disponible',
      sex: driver?.sex || 'Masculino',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: any) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'ERROR DE CONEXIÓN', description: 'La base de datos no está disponible.' });
      return;
    }
    
    try {
      if (driver?.id) {
        await updateDriver(firestore, driver.id, values);
        toast({ title: 'ÉXITO', description: 'CONDUCTOR ACTUALIZADO CORRECTAMENTE' });
      } else {
        await addDriver(firestore, values);
        toast({ title: 'ÉXITO', description: 'NUEVO CONDUCTOR REGISTRADO' });
      }
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error('🔴 ERROR AL GUARDAR CONDUCTOR:', error);
      toast({ 
        variant: 'destructive', 
        title: 'ERROR DE GUARDADO', 
        description: error.message || 'NO SE PUDO GUARDAR EN LA BASE DE DATOS' 
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-t-4 border-t-primary shadow-xl">
          <CardHeader className="bg-slate-50/50">
            <CardTitle className="text-xl font-black uppercase tracking-tighter flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Información Maestra del Operador
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Nombres y Apellidos</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold text-slate-900 border-2 focus-visible:ring-primary" placeholder="EJ: JUAN PÉREZ SOTO" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">RUT</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" placeholder="12.345.678-9" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Correo Electrónico</FormLabel>
                <FormControl><Input type="email" className="h-12 border-2" placeholder="ejemplo@minabus.cl" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Domicilio Particular</FormLabel>
                <FormControl><Input className="h-12 border-2" placeholder="Dirección completa, Ciudad" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Teléfono de Contacto</FormLabel>
                <FormControl><Input className="h-12 border-2" placeholder="+56 9 1234 5678" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="nationality" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Nacionalidad</FormLabel>
                <FormControl><Input className="h-12 border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Fecha de Nacimiento</FormLabel>
                <FormControl><Input type="date" className="h-12 border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} className="font-bold h-12 px-8 border-2">CANCELAR</Button>
          <Button type="submit" disabled={isSubmitting} className="font-black px-10 h-12 shadow-lg hover:scale-105 transition-transform bg-primary text-white">
            {isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            GUARDAR REGISTRO
          </Button>
        </div>
      </form>
    </Form>
  );
}
