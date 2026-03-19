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
import { Loader, Save, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';
import { normalizeDate } from '@/lib/utils';

export function DriverForm({ driver }: { driver?: any }) {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<any>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      fullName: "",
      rut: "",
      birthDate: "",
      address: "",
      phone: "",
      nationality: "Chilena",
      sex: "Masculino",
      status: "Disponible",
      email: "",
    },
  });

  const { isSubmitting } = form.formState;

  useEffect(() => {
    if (!driver) return;

    // Reset quirúrgico para asegurar compatibilidad de tipos
    form.reset({
      fullName: String(driver.fullName || ""),
      rut: String(driver.rut || ""),
      birthDate: normalizeDate(driver.birthDate),
      address: String(driver.address || ""),
      phone: String(driver.phone || ""),
      nationality: String(driver.nationality || "Chilena"),
      sex: String(driver.sex || "Masculino"),
      status: String(driver.status || "Disponible"),
      email: String(driver.email || ""),
    });
  }, [driver, form]);

  async function onSubmit(values: any) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'ERROR DE SISTEMA', description: 'Firebase no disponible.' });
      return;
    }

    try {
      if (driver && driver.id) {
        // Aseguramos que el ID sea string
        const safeDriverId = String(driver.id);
        await updateDriver(firestore, safeDriverId, values);
        toast({ title: 'CONDUCTOR ACTUALIZADO' });
      } else {
        await addDriver(firestore, values);
        toast({ title: 'CONDUCTOR REGISTRADO' });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error("SUBMIT ERROR:", error);
      toast({
        variant: 'destructive',
        title: 'ERROR AL GUARDAR',
        description: error.message?.includes('indexOf') 
          ? "Error crítico de tipos en el SDK. Contacte a soporte." 
          : "No se pudo procesar la solicitud en Firestore."
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-20">
        <Card className="border-t-4 border-t-primary shadow-lg">
          <CardHeader className="bg-muted/10 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-primary" /> Información del Trabajador
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => ( 
                <FormItem className="md:col-span-2">
                    <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">Nombres y Apellidos</FormLabel>
                    <FormControl><Input className="uppercase font-bold h-11 border-2" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="rut" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">RUT</FormLabel>
                    <FormControl><Input className="uppercase font-mono font-bold h-11 border-2" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="email" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">Email</FormLabel>
                    <FormControl><Input type="email" className="h-11 border-2" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">Teléfono</FormLabel>
                    <FormControl><Input className="h-11 border-2" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">Estado</FormLabel>
                  <Select
                    value={String(field.value || "Disponible")}
                    onValueChange={(v)=>field.onChange(String(v))}
                  >
                    <FormControl><SelectTrigger className="h-11 font-bold border-2"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Disponible">DISPONIBLE</SelectItem>
                      <SelectItem value="En Ruta">EN RUTA</SelectItem>
                      <SelectItem value="Enfermo con licencia médica">LICENCIA MÉDICA</SelectItem>
                      <SelectItem value="En proceso de exámenes para aprobación">EXÁMENES</SelectItem>
                      <SelectItem value="En proceso de acreditación">ACREDITACIÓN</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
             <FormField control={form.control} name="address" render={({ field }) => ( 
                <FormItem className="md:col-span-2">
                    <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">Dirección</FormLabel>
                    <FormControl><Input className="h-11 border-2" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
             <FormField control={form.control} name="birthDate" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase text-muted-foreground">F. Nacimiento</FormLabel>
                    <FormControl><Input type="date" className="h-11 border-2" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 p-6 bg-white border-2 rounded-xl shadow-xl">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="font-bold uppercase text-xs">Cerrar</Button>
          <Button type="submit" disabled={isSubmitting} className="px-12 font-black h-12 uppercase tracking-widest text-sm bg-primary text-white shadow-lg">
            {isSubmitting ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
            {driver?.id ? 'Actualizar Registro' : 'Registrar'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
