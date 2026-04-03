'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader, Save, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// IMPORTACIÓN EXCLUSIVA DE WRAPPERS SEGUROS (NO USAR FIREBASE DIRECTO)
import { safeAddDoc, safeUpdateDoc } from '@/lib/firestoreSafe';

// Esquema local sincronizado para evitar errores de validación externos
const localDriverSchema = z.object({
  fullName: z.string().min(1, 'El nombre es obligatorio.'),
  rut: z.string().min(1, 'El RUT es obligatorio.'),
  phone: z.string().min(1, 'El teléfono es obligatorio.'),
  claseLicencia: z.any().optional(),
  status: z.any().optional(),
});

export function DriverForm({ driver }: { driver?: any }) {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(localDriverSchema),
    defaultValues: {
      fullName: '',
      rut: '',
      phone: '',
      claseLicencia: 'A2',
      status: 'Disponible',
    },
  });

  useEffect(() => {
    if (driver) {
      form.reset({
        fullName: String(driver.fullName || ''),
        rut: String(driver.rut || ''),
        phone: String(driver.phone || ''),
        claseLicencia: String(driver.claseLicencia || 'A2'),
        status: String(driver.status || 'Disponible'),
      });
    }
  }, [driver, form]);

  async function onSubmit(values: any) {
    try {
      // 🛡️ ADUANA DE DATOS: LIMPIEZA TOTAL ANTES DE ENVIAR AL BACKEND
      const cleanedData = {
        fullName: String(values.fullName || "").toUpperCase().trim(),
        rut: String(values.rut || "").toUpperCase().trim(),
        phone: String(values.phone || "").trim(),
        // Convertimos cualquier objeto de Select a String puro para evitar crash .indexOf
        claseLicencia: values.claseLicencia && typeof values.claseLicencia === 'object' 
          ? String(values.claseLicencia.value || "") 
          : String(values.claseLicencia || "A2"),
        status: values.status && typeof values.status === 'object' 
          ? String(values.status.value || "") 
          : String(values.status || "Disponible"),
      };

      if (driver?.id) {
        // ACTUALIZAR CON ID BLINDADO
        await safeUpdateDoc('drivers', String(driver.id), cleanedData);
        toast({ title: "✅ ACTUALIZADO", description: "Expediente actualizado en producción." });
      } else {
        // CREAR NUEVO
        await safeAddDoc('drivers', cleanedData);
        toast({ title: "✅ REGISTRADO", description: "Nuevo operador dado de alta con éxito." });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error("ERROR CRÍTICO EN FORMULARIO:", error);
      toast({ 
        variant: 'destructive', 
        title: 'FALLO DE SINCRONIZACIÓN', 
        description: "Firestore rechazó los datos. Revise los tipos." 
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pb-20">
        <Card className="border-t-4 border-t-primary shadow-2xl overflow-hidden">
          <CardHeader className="bg-slate-50 border-b">
            <CardTitle className="text-xl font-black text-primary flex items-center gap-2">
              <UserPlus className="h-6 w-6" />
              FORMULARIO DE EXPEDIENTE OPERACIONAL
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
            
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-black text-[10px] uppercase text-slate-500 tracking-widest">Nombre Completo del Operador</FormLabel>
                <FormControl><Input className="h-14 uppercase font-bold border-2 focus:border-primary transition-all" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-[10px] uppercase text-slate-500 tracking-widest">RUT / ID</FormLabel>
                <FormControl><Input className="h-14 uppercase font-bold border-2 focus:border-primary transition-all" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-[10px] uppercase text-slate-500 tracking-widest">Teléfono Directo</FormLabel>
                <FormControl><Input className="h-14 font-bold border-2 focus:border-primary transition-all" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="claseLicencia" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-[10px] uppercase text-slate-500 tracking-widest">Clase de Licencia</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                  <FormControl><SelectTrigger className="h-14 font-bold border-2"><SelectValue placeholder="Seleccionar clase..." /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="A2">CLASE A2</SelectItem>
                    <SelectItem value="A4">CLASE A4</SelectItem>
                    <SelectItem value="A5">CLASE A5</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-[10px] uppercase text-slate-500 tracking-widest">Estado Operativo Actual</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                  <FormControl><SelectTrigger className="h-14 font-bold border-2"><SelectValue placeholder="Seleccionar estado..." /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="Disponible">DISPONIBLE</SelectItem>
                    <SelectItem value="En Ruta">EN RUTA</SelectItem>
                    <SelectItem value="Licencia Médica">LICENCIA MÉDICA</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row justify-end gap-4">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="h-14 px-8 font-bold uppercase text-[10px]">Cancelar Operación</Button>
          <Button 
            type="submit" 
            disabled={form.formState.isSubmitting} 
            className="h-14 px-12 font-black bg-primary text-white shadow-xl hover:scale-[1.02] transition-transform uppercase flex gap-3 tracking-widest"
          >
            {form.formState.isSubmitting ? <Loader className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />}
            {driver?.id ? 'Actualizar Registro' : 'Confirmar y Guardar'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
