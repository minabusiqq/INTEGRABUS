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

  // Efecto de Carga y Limpieza de Fecha ISO
  useEffect(() => {
    if (driver) {
      form.reset({
        fullName: driver.fullName || '',
        rut: driver.rut || '',
        email: driver.email || '',
        address: driver.address || '',
        phone: driver.phone || '',
        nationality: driver.nationality || 'CHILENA',
        // 🛠️ FIX: Limpiar formato ISO para que el input tipo date lo reconozca
        birthDate: driver.birthDate ? String(driver.birthDate).split('T')[0] : '',
        status: driver.status || 'Disponible',
        sex: driver.sex || 'Masculino',
      });
    }
  }, [driver, form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: any) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'SIN CONEXIÓN', description: 'No se detectó base de datos.' });
      return;
    }
    
    try {
      // 🛠️ FIX: Asegurar que la fecha sea un String puro antes del envío
      const payload = {
        ...values,
        birthDate: String(values.birthDate).split('T')[0]
      };

      if (driver?.id) {
        await updateDriver(firestore, driver.id, payload);
        toast({ title: 'CONDUCTOR ACTUALIZADO' });
      } else {
        await addDriver(firestore, payload);
        toast({ title: 'REGISTRO EXITOSO' });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error('🔴 ERROR AL GUARDAR CONDUCTOR:', error);
      toast({ 
        variant: 'destructive', 
        title: 'ERROR DE GUARDADO', 
        description: error.message || 'Error interno en Firestore' 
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
              Información del Operador
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Nombres y Apellidos</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">RUT</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Correo Electrónico</FormLabel>
                <FormControl><Input type="email" className="h-12 border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Domicilio Particular</FormLabel>
                <FormControl><Input className="h-12 border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Teléfono</FormLabel>
                <FormControl><Input className="h-12 border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="nationality" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500">Nacionalidad</FormLabel>
                <FormControl><Input className="h-12 uppercase border-2" {...field} /></FormControl>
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
          <Button type="button" variant="outline" onClick={() => router.back()} className="h-12 px-8 font-bold border-2">CANCELAR</Button>
          <Button type="submit" disabled={isSubmitting} className="h-12 px-10 font-black shadow-lg bg-primary text-white hover:scale-105 transition-transform">
            {isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            GUARDAR REGISTRO
          </Button>
        </div>
      </form>
    </Form>
  );
}
