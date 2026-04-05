'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { Loader2, ShieldCheck, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// --- USAMOS LA CONEXIÓN QUE YA SABEMOS QUE FUNCIONA ---
import { useFirestore } from '@/firebase'; 
import { doc, collection, setDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { driverFormSchema } from '@/lib/schemas';
import { cn } from '@/lib/utils';

interface DriverFormProps {
  driver?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DriverForm({ driver, onSuccess, onCancel }: DriverFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  // OBTENEMOS LA BASE DE DATOS DIRECTO DEL SISTEMA (Esto quita el error de "No inicializada")
  const db = useFirestore();

  const form = useForm({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      fullName: driver?.fullName || '',
      rut: driver?.rut || '',
      birthDate: driver?.birthDate ? String(driver.birthDate).split('T')[0] : '',
      phone: driver?.phone || '',
      email: driver?.email || '',
      address: driver?.address || '',
      status: driver?.status || 'Disponible',
      claseLicencia: driver?.claseLicencia || 'A2',
      nationality: driver?.nationality || 'CHILENA',
      sex: driver?.sex || 'Masculino',
    },
  });

  useEffect(() => {
    if (driver) {
      form.reset({
        ...driver,
        birthDate: driver.birthDate ? String(driver.birthDate).split('T')[0] : '',
      });
    }
  }, [driver, form]);

  async function onSubmit(values: any) {
    try {
      // VALIDACIÓN DE SEGURIDAD
      if (!db) {
        throw new Error("La conexión a la base de datos aún no está lista. Intente de nuevo en un segundo.");
      }

      // LIMPIEZA ANTI-GEMINI (Evita el error de los 3 meses)
      const dataToSave = {
        fullName: String(values.fullName || "").toUpperCase().trim(),
        rut: String(values.rut || "").toUpperCase().trim(),
        phone: String(values.phone || "").trim(),
        email: String(values.email || "").toLowerCase().trim(),
        address: String(values.address || "").toUpperCase().trim(),
        // Forzamos texto simple para evitar el error 'indexOf'
        status: values.status?.value || String(values.status || 'Disponible'),
        claseLicencia: values.claseLicencia?.value || String(values.claseLicencia || 'A2'),
        nationality: String(values.nationality || 'CHILENA'),
        sex: String(values.sex || 'Masculino'),
        birthDate: values.birthDate || null,
        updatedAt: serverTimestamp()
      };

      if (driver?.id) {
        // ACTUALIZAR CONDUCTOR EXISTENTE
        const docRef = doc(db, 'drivers', driver.id);
        await setDoc(docRef, dataToSave, { merge: true });
        toast({ title: '✅ OPERADOR ACTUALIZADO' });
      } else {
        // AGREGAR CONDUCTOR NUEVO
        const colRef = collection(db, 'drivers');
        await addDoc(colRef, { ...dataToSave, createdAt: serverTimestamp() });
        toast({ title: '✅ NUEVO REGISTRO CREADO' });
      }
      
      router.refresh();
      router.push('/drivers');
      if (onSuccess) onSuccess();

    } catch (error: any) {
      console.error("ERROR AL GUARDAR:", error);
      toast({ 
        variant: 'destructive', 
        title: 'FALLO DE ESCRITURA', 
        description: error.message 
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200">
          <div className="flex items-center gap-2 mb-6 text-blue-900">
             <UserPlus className="h-5 w-5" />
             <h2 className="font-black text-sm uppercase">{driver ? 'Editando Operador' : 'Nuevo Registro'}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-[10px] font-bold uppercase text-slate-500">Nombres y Apellidos</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-bold uppercase text-slate-500">RUT</FormLabel>
                <FormControl><Input className="h-12 uppercase font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-bold uppercase text-slate-500">Teléfono</FormLabel>
                <FormControl><Input className="h-12 font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="claseLicencia" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-bold uppercase text-slate-500">Clase de Licencia</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger className="h-12 font-bold border-2"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="A2">CLASE A2</SelectItem>
                    <SelectItem value="A4">CLASE A4</SelectItem>
                    <SelectItem value="A5">CLASE A5</SelectItem>
                    <SelectItem value="D">CLASE D</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-bold uppercase text-slate-500">Nacimiento</FormLabel>
                <FormControl><Input type="date" className="h-12 font-bold border-2" {...field} value={field.value || ''} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()} className="h-12 px-8 font-bold uppercase text-[10px]">Cancelar</Button>
          <div className="flex-1" />
          <Button 
            type="submit" 
            disabled={form.formState.isSubmitting} 
            className="h-14 px-12 font-black uppercase text-[11px] shadow-xl bg-blue-900 text-white rounded-2xl flex gap-2"
          >
            {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
            {driver ? 'Actualizar Operador' : 'Confirmar Alta'}
          </Button>
        </div>
      </form>
    </Form>
  );
}