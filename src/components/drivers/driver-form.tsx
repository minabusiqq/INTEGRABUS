'use client';

/**
 * 🔒 FORMULARIO MAESTRO DE REGISTRO V4.0
 * REGLA DE ORO: Blindaje de datos Gemini y normalización industrial.
 */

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
import { Loader2, ShieldCheck, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';
import { cn } from '@/lib/utils';

type DriverFormValues = z.infer<typeof driverFormSchema>;

interface DriverFormProps {
  driver?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DriverForm({ driver, onSuccess, onCancel }: DriverFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: driver ? {
        ...driver,
        birthDate: driver.birthDate || '',
    } : {
      fullName: '',
      rut: '',
      birthDate: '',
      address: '',
      phone: '',
      nationality: 'CHILENA',
      sex: 'Masculino',
      status: 'Disponible',
      email: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: any) {
    try {
      // 🛡️ ADUANA DE DATOS: Limpieza y normalización forzada
      const datosLimpios = {
        fullName: String(values.fullName || "").toUpperCase().trim(),
        rut: String(values.rut || "").toUpperCase().trim(),
        phone: String(values.phone || "").trim(),
        email: String(values.email || "").toLowerCase().trim(),
        address: String(values.address || "").toUpperCase().trim(),
        status: String(values.status || 'Disponible'),
        claseLicencia: String(values.claseLicencia || 'A2'),
        nationality: String(values.nationality || 'CHILENA'),
        sex: String(values.sex || 'Masculino'),
        birthDate: values.birthDate || null
      };

      if (driver?.id) {
        await updateDriver(driver.id, datosLimpios);
        toast({ title: '✅ REGISTRO ACTUALIZADO' });
      } else {
        await addDriver(datosLimpios);
        toast({ title: '✅ REGISTRO EXITOSO' });
      }
      
      if (onSuccess) onSuccess();
      router.refresh();
    } catch (error: any) {
      console.error("ERROR CRÍTICO AL GUARDAR:", error);
      toast({ 
        variant: 'destructive', 
        title: 'FALLO DE COMUNICACIÓN', 
        description: "El servidor rechazó los datos. Verifique los campos obligatorios." 
      });
    }
  }

  const labelClass = "text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1.5 block";
  const inputClass = "h-12 border-2 rounded-xl font-bold text-xs focus:border-primary transition-all bg-slate-50/50";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField control={form.control} name="fullName" render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel className={labelClass}>Nombre Completo del Operador</FormLabel>
              <FormControl><Input placeholder="EJ: JUAN PEREZ" className={cn(inputClass, "uppercase")} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="rut" render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>RUT / DNI</FormLabel>
              <FormControl><Input placeholder="12.345.678-9" className={cn(inputClass, "uppercase")} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="phone" render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Teléfono de Contacto</FormLabel>
              <FormControl><Input placeholder="+569..." className={inputClass} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel className={labelClass}>Correo Electrónico</FormLabel>
              <FormControl><Input placeholder="correo@ejemplo.com" type="email" className={inputClass} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Estado Operativo</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className={cn(inputClass, "font-black text-primary uppercase")}>
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="rounded-xl border-2">
                  <SelectItem value="Disponible">DISPONIBLE</SelectItem>
                  <SelectItem value="En Ruta">EN RUTA</SelectItem>
                  <SelectItem value="Licencia Médica">LICENCIA MÉDICA</SelectItem>
                  <SelectItem value="Vacaciones">VACACIONES</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="birthDate" render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Fecha de Nacimiento</FormLabel>
              <FormControl><Input type="date" className={inputClass} {...field} value={field.value || ''} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <div className="flex items-center gap-3 pt-8 border-t">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel} className="h-12 px-6 font-bold uppercase text-[10px] tracking-widest text-slate-400">
              Cancelar
            </Button>
          )}
          <div className="flex-1" />
          <Button type="submit" disabled={isSubmitting} className="h-14 px-12 font-black uppercase text-[11px] tracking-widest shadow-2xl bg-primary hover:scale-[1.02] transition-transform rounded-2xl">
            {isSubmitting ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : <ShieldCheck className="mr-2 h-5 w-5" />}
            {driver ? 'Actualizar Expediente' : 'Confirmar Alta'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
