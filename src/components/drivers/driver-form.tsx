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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader, Save, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';
import { sanitizeFirestoreData } from '@/lib/firestoreSanitizer';
import { ensureStringId } from '@/lib/firestoreId';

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

  async function onSubmit(formData: any) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'SIN CONEXIÓN CON FIREBASE' });
      return;
    }
    
    try {
      // 🛡️ CASTING EXPLÍCITO A STRING Y SANITIZACIÓN DE DATOS
      const cleanData = sanitizeFirestoreData({
        ...formData,
        fullName: String(formData.fullName || "").toUpperCase().trim(),
        rut: String(formData.rut || "").toUpperCase().trim(),
        email: String(formData.email || "").toLowerCase().trim(),
        address: String(formData.address || "").toUpperCase().trim(),
        phone: String(formData.phone || "").trim(),
        nationality: String(formData.nationality || "CHILENA").toUpperCase().trim(),
      });

      if (driver?.id) {
        // Blindaje de ID en la actualización
        const safeId = ensureStringId(driver.id);
        await updateDriver(firestore, safeId, cleanData);
        toast({ title: 'CONDUCTOR ACTUALIZADO CON ÉXITO' });
      } else {
        await addDriver(firestore, cleanData);
        toast({ title: 'CONDUCTOR REGISTRADO CORRECTAMENTE' });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error('🔴 ERROR AL GUARDAR CONDUCTOR:', error);
      toast({ 
        variant: 'destructive', 
        title: 'ERROR CRÍTICO AL GUARDAR', 
        description: error.message 
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-t-4 border-t-primary shadow-xl">
          <CardHeader className="bg-slate-50/50">
            <CardTitle className="text-xl font-black uppercase flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              FICHA MAESTRA DE PERSONAL
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Nombres y Apellidos</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" {...field} autoComplete="name" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">RUT / DNI</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Correo Electrónico</FormLabel>
                <FormControl><Input type="email" className="h-12 border-2" {...field} autoComplete="email" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Estado Operacional</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12 font-bold border-2">
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Disponible">Disponible</SelectItem>
                    <SelectItem value="En Ruta">En Ruta</SelectItem>
                    <SelectItem value="Enfermo con licencia médica">Enfermo con licencia médica</SelectItem>
                    <SelectItem value="En proceso de exámenes para aprobación">En proceso de exámenes</SelectItem>
                    <SelectItem value="En proceso de acreditación">En proceso de acreditación</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Teléfono Movil</FormLabel>
                <FormControl><Input className="h-12 border-2" {...field} autoComplete="tel" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Fecha de Nacimiento</FormLabel>
                <FormControl><Input type="date" className="h-12 border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 pb-10">
          <Button type="button" variant="outline" onClick={() => router.back()} className="h-12 px-8 font-bold border-2 uppercase">Cancelar</Button>
          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="h-12 px-10 font-black bg-primary text-white shadow-lg hover:scale-105 transition-transform uppercase"
          >
            {isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            Guardar Registro Maestro
          </Button>
        </div>
      </form>
    </Form>
  );
}
