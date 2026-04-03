'use client';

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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import type { Driver } from '@/lib/types';
import { driverFormSchema } from '@/lib/schemas';

type DriverFormValues = z.infer<typeof driverFormSchema>;

interface DriverFormProps {
  driver?: Driver;
}

export function DriverForm({ driver }: DriverFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: driver ? {
        ...driver,
        birthDate: driver.birthDate ? new Date(driver.birthDate).toISOString().split('T')[0] : '',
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
      // ESTA PARTE ES VITAL: Limpia los datos de Gemini
      const datosLimpios = {
        fullName: String(values.fullName || "").toUpperCase(),
        rut: String(values.rut || ""),
        phone: String(values.phone || ""),
        email: String(values.email || ""),
        address: String(values.address || ""),
        // Si es un objeto de select, sacamos solo el valor de texto
        status: values.status?.value || String(values.status || 'Disponible'),
        claseLicencia: values.claseLicencia?.value || String(values.claseLicencia || 'A2'),
        nationality: String(values.nationality || 'CHILENA'),
        sex: String(values.sex || 'Masculino'),
        birthDate: values.birthDate || null
      };

      if (driver?.id) {
        // Usamos la función del paso 2
        await updateDriver(driver.id, datosLimpios);
        toast({ title: '✅ CONDUCTOR ACTUALIZADO' });
      } else {
        await addDriver(datosLimpios);
        toast({ title: '✅ CONDUCTOR REGISTRADO' });
      }
      
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      console.error("ERROR AL GUARDAR:", error);
      toast({ 
        variant: 'destructive', 
        title: 'FALLO DE ESCRITURA', 
        description: "Error: No se pudo conectar con la base de datos. " + error.message 
      });
    }
  }

  const renderField = (name: keyof DriverFormValues, label: string, type = 'text', placeholder?: string) => (
    <FormField control={form.control} name={name} render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl><Input placeholder={placeholder || `Ingresa ${label.toLowerCase()}`} type={type} {...field} value={field.value as any || ''} /></FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  
  const renderDateField = (name: keyof DriverFormValues, label: string) => (
    <FormField control={form.control} name={name} render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          <FormControl><Input type="date" {...field} value={field.value || ''} /></FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Información Personal del Conductor</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {renderField('fullName', 'Nombres y Apellidos Completos')}
            {renderField('rut', 'RUT')}
            {renderDateField('birthDate', 'Fecha de Nacimiento')}
            {renderField('address', 'Dirección Completa')}
            {renderField('phone', 'Teléfono')}
            {renderField('nationality', 'Nacionalidad')}
             <FormField control={form.control} name="sex" render={({ field }) => (
                <FormItem>
                  <FormLabel>Sexo</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona el sexo" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Masculino">Masculino</SelectItem>
                      <SelectItem value="Femenino">Femenino</SelectItem>
                      <SelectItem value="Prefiero no responder">Prefiero no responder</SelectItem>
                      <SelectItem value="Otro">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {renderField('email', 'Correo Electrónico', 'email')}
            <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona un estado" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Disponible">Disponible</SelectItem>
                      <SelectItem value="En Ruta">En Ruta</SelectItem>
                      <SelectItem value="Enfermo con licencia médica">Enfermo con licencia médica</SelectItem>
                      <SelectItem value="En proceso de exámenes para aprobación">En proceso de exámenes para aprobación</SelectItem>
                      <SelectItem value="En proceso de acreditación">En proceso de acreditación</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
            {driver ? 'Actualizar Conductor' : 'Guardar Conductor'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
