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
import { Loader, Save, UserPlus, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
      toast({ 
        variant: 'destructive', 
        title: 'SISTEMA EN ESPERA', 
        description: 'La base de datos aún se está conectando. Por favor, espere 2 segundos y vuelva a intentar.' 
      });
      return;
    }
    
    try {
      if (driver?.id) {
        await updateDriver(firestore, String(driver.id), values);
        toast({ title: 'CONDUCTOR ACTUALIZADO' });
      } else {
        await addDriver(firestore, values);
        toast({ title: 'CONDUCTOR REGISTRADO EXITOSAMENTE' });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error('🔴 ERROR CRÍTICO:', error);
      toast({ 
        variant: 'destructive', 
        title: 'ERROR DE GUARDADO', 
        description: 'No se pudo procesar el registro. Verifique que todos los campos sean válidos.' 
      });
    }
  }

  return (
    <Form {...form}>
      {!firestore && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Conectando con la base de datos maestra... Por favor espere.
          </AlertDescription>
        </Alert>
      )}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-t-4 border-t-primary shadow-2xl">
          <CardHeader className="bg-slate-50/50">
            <CardTitle className="text-xl font-black uppercase flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              REGISTRO DE PERSONAL OPERATIVO
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Nombres y Apellidos</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 uppercase font-bold border-2 focus:border-primary" 
                    autoComplete="name"
                    placeholder="EJ: JUAN PÉREZ GÓMEZ"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">RUT (ID)</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 uppercase font-bold border-2 focus:border-primary" 
                    autoComplete="off"
                    placeholder="12.345.678-9"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">E-Mail</FormLabel>
                <FormControl>
                  <Input 
                    type="email" 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="email"
                    placeholder="correo@ejemplo.com"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Domicilio Particular</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="street-address"
                    placeholder="Dirección completa"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Teléfono de Contacto</FormLabel>
                <FormControl>
                  <Input 
                    className="h-12 border-2 focus:border-primary" 
                    autoComplete="tel"
                    placeholder="+56 9 ..."
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Fecha de Nacimiento</FormLabel>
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
          <Button 
            type="submit" 
            disabled={isSubmitting || !firestore} 
            className="h-12 px-10 font-black shadow-lg bg-primary text-white hover:scale-105 transition-transform"
          >
            {isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            CONFIRMAR Y GUARDAR
          </Button>
        </div>
      </form>
    </Form>
  );
}
