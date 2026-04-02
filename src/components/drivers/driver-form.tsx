'use client';

import React, { useEffect } from 'react';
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
import { Loader, Save, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';

/**
 * 📝 FORMULARIO DE CONDUCTORES V7.0
 * Con soporte para autocomplete y blindaje de tipos para evitar errores de SDK.
 */

export function DriverForm({ driver }: { driver?: any }) {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      fullName: '',
      rut: '',
      email: '',
      address: '',
      phone: '',
      nationality: 'CHILENA',
      birthDate: '',
      status: 'Disponible',
      sex: 'Masculino',
    },
  });

  useEffect(() => {
    if (driver) {
      form.reset({
        fullName: String(driver.fullName || ''),
        rut: String(driver.rut || ''),
        email: String(driver.email || ''),
        address: String(driver.address || ''),
        phone: String(driver.phone || ''),
        nationality: String(driver.nationality || 'CHILENA'),
        birthDate: driver.birthDate ? String(driver.birthDate).split('T')[0] : '',
        status: String(driver.status || 'Disponible'),
        sex: String(driver.sex || 'Masculino'),
      });
    }
  }, [driver, form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: any) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'ERROR CRÍTICO', description: 'Base de datos no disponible.' });
      return;
    }
    
    try {
      if (driver?.id) {
        await updateDriver(firestore, String(driver.id), values);
        toast({ title: 'CAMBIOS GUARDADOS' });
      } else {
        await addDriver(firestore, values);
        toast({ title: 'CONDUCTOR REGISTRADO' });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error('🔴 ERROR TÉCNICO EN FORMULARIO:', error);
      toast({ 
        variant: 'destructive', 
        title: 'FALLO AL GUARDAR', 
        description: 'Error interno de comunicación. Reintente en un momento.' 
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-t-4 border-t-primary shadow-2xl">
          <CardHeader className="bg-slate-50/50">
            <CardTitle className="text-xl font-black uppercase flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              DATOS MAESTROS DEL CONDUCTOR
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Nombres y Apellidos</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 uppercase font-bold border-2 focus:border-primary" 
                    autoComplete="name"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">RUT</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 uppercase font-bold border-2 focus:border-primary" 
                    autoComplete="off"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Correo Electrónico</FormLabel>
                <FormControl>
                  <Input 
                    type="email" 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="email"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Domicilio</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="street-address"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Teléfono</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="tel"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Fecha de Nacimiento</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="bday"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} className="h-12 px-8 font-bold border-2">CANCELAR</Button>
          <Button type="submit" disabled={isSubmitting} className="h-12 px-10 font-black shadow-lg bg-primary text-white hover:scale-105 transition-transform">
            {isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            GUARDAR CONDUCTOR
          </Button>
        </div>
      </form>
    </Form>
  );
}
