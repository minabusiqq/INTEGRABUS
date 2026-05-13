'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import type { MiniDashData } from '@/lib/types';
import { Loader } from 'lucide-react';
import { useEffect } from 'react';

const formSchema = z.object({
  trabajadores: z.coerce.number().min(0, "Debe ser un número positivo."),
  accidentesFatales: z.coerce.number().min(0, "Debe ser un número positivo."),
  tasaAccidentabilidad: z.coerce.number().min(0, "Debe ser un número positivo."),
  dotacionMujeres: z.coerce.number().min(0, "Debe ser un número positivo."),
  vehiculosOperativos: z.coerce.number().min(0, "Debe ser un número positivo."),
  kilometrosDia: z.coerce.number().min(0, "Debe ser un número positivo."),
  serviciosDia: z.coerce.number().min(0, "Debe ser un número positivo."),
  clientesActivos: z.coerce.number().min(0, "Debe ser un número positivo."),
});

interface MiniDashFormProps {
  data: MiniDashData | null;
}

export function MiniDashForm({ data }: MiniDashFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      trabajadores: 0,
      accidentesFatales: 0,
      tasaAccidentabilidad: 0,
      dotacionMujeres: 0,
      vehiculosOperativos: 0,
      kilometrosDia: 0,
      serviciosDia: 0,
      clientesActivos: 0,
    },
  });

  useEffect(() => {
    if (data) {
      form.reset(data);
    }
  }, [data, form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    try {
      await setDoc(doc(firestore, 'minidash', 'main'), values);
      toast({
        title: "MiniDash Actualizado",
        description: "Los indicadores se han guardado correctamente.",
      });
    } catch (error) {
      console.error("Error guardando MiniDash:", error);
      toast({
        variant: "destructive",
        title: "Error al Guardar",
        description: "No se pudieron actualizar los indicadores.",
      });
    }
  }

  const renderField = (name: keyof z.infer<typeof formSchema>, label: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type="number" {...field} />
          </FormControl>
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
            <CardTitle>Valores de los Indicadores</CardTitle>
            <CardDescription>
              Introduce los valores numéricos para cada indicador del MiniDash.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {renderField('trabajadores', 'Dotación')}
            {renderField('accidentesFatales', 'Accidentes Fatales')}
            {renderField('tasaAccidentabilidad', 'Tasa Accidentabilidad Anual (%)')}
            {renderField('dotacionMujeres', 'Dotación de Mujeres (%)')}
            {renderField('vehiculosOperativos', 'Vehículos Operativos')}
            {renderField('kilometrosDia', 'Kilometraje Total')}
            {renderField('serviciosDia', 'Servicios al Día')}
            {renderField('clientesActivos', 'Clientes Activos')}
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cambios
          </Button>
        </div>
      </form>
    </Form>
  );
}
