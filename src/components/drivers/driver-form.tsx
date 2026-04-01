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
import { Loader, Save, ArrowLeft } from 'lucide-react';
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
    defaultValues: driver ? {
      fullName: driver.fullName || '',
      rut: driver.rut || '',
      email: driver.email || '',
      address: driver.address || '',
      phone: driver.phone || '',
      nationality: driver.nationality || 'Chilena',
      birthDate: driver.birthDate || '',
      status: driver.status || 'Disponible',
      sex: driver.sex || 'Masculino',
    } : {
      fullName: '',
      rut: '',
      email: '',
      address: '',
      phone: '',
      nationality: 'Chilena',
      birthDate: '',
      status: 'Disponible',
      sex: 'Masculino',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: any) {
    if (!firestore) return;
    try {
      if (driver?.id) {
        await updateDriver(firestore, driver.id, values);
        toast({ title: 'CONDUCTOR ACTUALIZADO' });
      } else {
        await addDriver(firestore, values);
        toast({ title: 'CONDUCTOR REGISTRADO' });
      }
      router.push('/drivers');
      router.refresh();
    } catch (error) {
      toast({ variant: 'destructive', title: 'ERROR AL GUARDAR' });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-t-4 border-t-primary">
          <CardHeader><CardTitle className="text-lg font-black uppercase">Ficha del Conductor</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2"><FormLabel className="text-[10px] font-black uppercase">Nombre Completo</FormLabel><FormControl><Input className="uppercase font-bold" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem><FormLabel className="text-[10px] font-black uppercase">RUT</FormLabel><FormControl><Input className="uppercase font-bold" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem><FormLabel className="text-[10px] font-black uppercase">E-Mail</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem><FormLabel className="text-[10px] font-black uppercase">Domicilio</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem><FormLabel className="text-[10px] font-black uppercase">Teléfono</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="nationality" render={({ field }) => (
              <FormItem><FormLabel className="text-[10px] font-black uppercase">Nacionalidad</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem><FormLabel className="text-[10px] font-black uppercase">Fecha de Nacimiento</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </CardContent>
        </Card>
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} className="font-bold">CANCELAR</Button>
          <Button type="submit" disabled={isSubmitting} className="font-black px-8">
            {isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            GUARDAR DATOS
          </Button>
        </div>
      </form>
    </Form>
  );
}
