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
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import type { Driver } from '@/lib/types';
import { doc, collection } from 'firebase/firestore';
import { driverFormSchema } from '@/lib/schemas';

type DriverFormValues = z.infer<typeof driverFormSchema>;

interface DriverFormProps {
  driver?: Driver;
}

const parseDateForInput = (dateString?: string | null) => {
    if (!dateString) return '';
    try {
        const date = new Date(dateString + 'T00:00:00');
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
    } catch {
        return '';
    }
};

export function DriverForm({ driver }: DriverFormProps) {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: driver ? {
        ...driver,
        birthDate: parseDateForInput(driver.birthDate),
        preOccupationalExamDate: parseDateForInput(driver.preOccupationalExamDate),
        nextOccupationalExamDate: parseDateForInput(driver.nextOccupationalExamDate),
        licenseExpiryDate: parseDateForInput(driver.licenseExpiryDate),
        proximosExamenesGranAlturaGeografica: parseDateForInput(driver.proximosExamenesGranAlturaGeografica),
        proximaEvaluacionPsicolaboral: parseDateForInput(driver.proximaEvaluacionPsicolaboral),
    } : {
      fullName: '',
      rut: '',
      birthDate: '',
      address: '',
      phone: '',
      nationality: 'Chilena',
      sex: 'Masculino',
      status: 'Disponible',
      email: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: DriverFormValues) {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error de Sistema',
        description: 'Firebase no está completamente disponible.',
      });
      return;
    }

    try {
        if (driver) {
            await updateDriver(firestore, driver.id, values);
            toast({
                title: 'Conductor Actualizado',
                description: `Los datos de ${values.fullName} han sido actualizados.`
            });
            router.push(`/drivers/${driver.id}`);
        } else {
            const driverId = doc(collection(firestore, 'drivers')).id;
            await addDriver(firestore, driverId, values);
            toast({
              title: 'Conductor Agregado',
              description: `El conductor ${values.fullName} ha sido registrado.`,
            });
            router.push('/drivers');
        }
        router.refresh();
    } catch (error) {
      console.error('🔴 ERROR COMPLETO EN FORMULARIO:', error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: error instanceof Error ? `Error al guardar conductor: ${error.message}` : 'No se pudo guardar el conductor. Revisa la consola para más detalles.',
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

        <Card>
          <CardHeader>
            <CardTitle>Fechas de Expiración</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {renderDateField('licenseExpiryDate', 'Vencimiento Licencia')}
              {renderDateField('nextOccupationalExamDate', 'Próximo Ocupacional')}
              {renderDateField('proximosExamenesGranAlturaGeografica', 'Próximo Examen Gran Altura')}
              {renderDateField('proximaEvaluacionPsicolaboral', 'Próxima Ev. Psicolaboral')}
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
