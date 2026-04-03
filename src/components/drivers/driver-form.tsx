'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader, Save, UserPlus, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// USAMOS TUS WRAPPERS SEGUROS
import { safeAddDoc, safeUpdateDoc } from '@/lib/firestoreSafe';
import { driverFormSchema } from '@/lib/schemas';

export function DriverForm({ driver }: { driver?: any }) {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(driverFormSchema),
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
      console.log("Iniciando guardado...", values);

      // --- LIMPIEZA MANUAL ANTI-GEMINI ---
      // Forzamos que todo sea texto simple antes de ir a la DB
      const dataToSave = {
        fullName: String(values.fullName).toUpperCase().trim(),
        rut: String(values.rut).trim(),
        phone: String(values.phone).trim(),
        // Si Gemini mandó un objeto de select, nos quedamos solo con el valor
        claseLicencia: typeof values.claseLicencia === 'object' ? values.claseLicencia.value : String(values.claseLicencia),
        status: typeof values.status === 'object' ? values.status.value : String(values.status),
      };

      if (driver?.id) {
        // ACTUALIZAR
        await safeUpdateDoc('drivers', driver.id, dataToSave);
        toast({ title: "✅ ACTUALIZADO", description: "El operador se guardó con éxito." });
      } else {
        // CREAR NUEVO
        await safeAddDoc('drivers', dataToSave);
        toast({ title: "✅ REGISTRADO", description: "Nuevo operador creado con éxito." });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error("ERROR CRÍTICO FIREBASE:", error);
      toast({ 
        variant: 'destructive', 
        title: 'FALLO DE ESCRITURA', 
        description: error.message || "Error de conexión con Firestore"
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pb-20">
        <Card className="border-t-4 border-t-blue-900 shadow-2xl">
          <CardHeader className="bg-slate-50 border-b">
            <CardTitle className="text-xl font-black text-blue-900 flex items-center gap-2">
              <UserPlus className="h-6 w-6" />
              EDITANDO OPERADOR
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
            
            <FormField control={form.control} name="fullName" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-black text-xs uppercase text-slate-500">Nombre Completo</FormLabel>
                <FormControl><Input className="h-14 uppercase font-bold border-2 focus:ring-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <FormField control={form.control} name="rut" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-xs uppercase text-slate-500">RUT</FormLabel>
                <FormControl><Input className="h-14 uppercase font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-xs uppercase text-slate-500">Teléfono</FormLabel>
                <FormControl><Input className="h-14 font-bold border-2" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="claseLicencia" render={({ field }) => (
              <FormItem>
                <FormLabel className="font-black text-xs uppercase text-slate-500">Clase Licencia</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                  <FormControl><SelectTrigger className="h-14 font-bold border-2"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="A2">A2</SelectItem>
                    <SelectItem value="A4">A4</SelectItem>
                    <SelectItem value="A5">A5</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="h-14 px-8 font-bold uppercase">Cancelar</Button>
          <Button 
            type="submit" 
            disabled={form.formState.isSubmitting} 
            className="h-14 px-12 font-black bg-blue-900 text-white shadow-xl hover:bg-blue-800 uppercase flex gap-3"
          >
            {form.formState.isSubmitting ? <Loader className="animate-spin" /> : <Save className="h-5 w-5" />}
            {driver?.id ? 'Actualizar Operador' : 'Guardar'}
          </Button>
        </div>
      </form>
    </Form>
  );
}