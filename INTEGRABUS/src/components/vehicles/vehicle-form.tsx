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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Vehicle } from '@/lib/types';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { addVehicle, updateVehicle } from '@/lib/data';
import { useFirestore, useStorage } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { vehicleFormSchema } from '@/lib/schemas';
import { useState, useEffect } from 'react';
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';
import { doc, collection } from 'firebase/firestore';

type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

interface VehicleFormProps {
  vehicle?: Vehicle;
}

export function VehicleForm({ vehicle }: VehicleFormProps) {
  const router = useRouter();
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>(vehicle?.photoUrl || PLACEHOLDER_VEHICLE_IMAGE);

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      busNumber: vehicle?.busNumber || '',
      licensePlate: vehicle?.licensePlate || '',
      vehicleType: vehicle?.vehicleType || 'Bus',
      make: vehicle?.make || '',
      model: vehicle?.model || '',
      year: vehicle?.year || new Date().getFullYear(),
      chassisNumber: vehicle?.chassisNumber || '',
      engineNumber: vehicle?.engineNumber || '',
      status: vehicle?.status || 'Active',
      lastTechnicalRevisionDate: vehicle?.lastTechnicalRevisionDate || null,
      nextTechnicalRevisionDate: vehicle?.nextTechnicalRevisionDate || null,
      lastInsuranceDate: vehicle?.lastInsuranceDate || null,
      nextInsuranceDate: vehicle?.nextInsuranceDate || null,
      lastCirculationPermitDate: vehicle?.lastCirculationPermitDate || null,
      nextCirculationPermitDate: vehicle?.nextCirculationPermitDate || null,
    },
  });

  useEffect(() => {
    let objectUrl: string | null = null;
    if (photoFile) {
      objectUrl = URL.createObjectURL(photoFile);
      setPhotoPreview(objectUrl);
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [photoFile]);


  const { isSubmitting } = form.formState;
  
  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPhotoFile(file);
    }
  };


  async function onSubmit(values: VehicleFormValues) {
    if (!firestore || !storage) {
      toast({
        variant: 'destructive',
        title: 'Error de Firebase',
        description: 'Servicios de Firebase no están disponibles.',
      });
      return;
    }

    try {
      if (vehicle) {
        await updateVehicle(firestore, storage, vehicle.id, values, photoFile);
        toast({ 
          title: 'Vehículo Actualizado', 
          description: `El vehículo ${values.busNumber} se ha actualizado.` 
        });
        router.push(`/fleet/${vehicle.id}`);
      } else {
        const vehicleId = doc(collection(firestore, 'vehicles')).id;
        await addVehicle(firestore, storage, vehicleId, values, photoFile);
        toast({ 
          title: 'Vehículo Agregado', 
          description: `El vehículo ${values.busNumber} se ha registrado.` 
        });
        router.push('/fleet');
      }
      router.refresh();

    } catch (error) {
      const errorMessage = error instanceof Error 
        ? `Error al guardar vehículo: ${error.message}` 
        : 'Ocurrió un error inesperado.';
      
      console.error('🔴 ERROR COMPLETO EN FORMULARIO:', error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: errorMessage,
      });
    }
  }
  
  const renderField = (name: keyof VehicleFormValues, label: string, type = 'text') => (
    <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
            <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                    <Input placeholder={`Ingresa ${label.toLowerCase()}`} type={type} {...field} value={field.value as any || ''} />
                </FormControl>
                <FormMessage />
            </FormItem>
        )}
    />
  );
  
  const renderDateField = (name: keyof VehicleFormValues, label: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type="date" {...field} value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''} />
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
                <CardTitle>Información Principal</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="md:col-span-1 space-y-4">
                  <div className="aspect-[4/3] rounded-md border bg-muted overflow-hidden flex items-center justify-center">
                    <img src={photoPreview} alt="Vista previa" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.src = PLACEHOLDER_VEHICLE_IMAGE }} />
                  </div>
                   <Input type="file" accept="image/*" onChange={handlePhotoChange} />
                </div>
                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {renderField('busNumber', 'Número de Bus Interno')}
                    {renderField('licensePlate', 'Patente o Placa')}
                    <FormField
                        control={form.control}
                        name="vehicleType"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Tipo de Vehículo</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona un tipo" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Bus">Bus</SelectItem>
                                    <SelectItem value="Minibus">Minibus</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    {renderField('make', 'Marca')}
                    {renderField('model', 'Modelo')}
                    {renderField('year', 'Año', 'number')}
                    <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Estado</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona un estado" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Active">Disponible</SelectItem>
                                    <SelectItem value="In Route">En Ruta</SelectItem>
                                    <SelectItem value="Maintenance">En Mantenimiento</SelectItem>
                                    <SelectItem value="Retired">De Baja</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
              </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Identificación del Vehículo</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {renderField('chassisNumber', 'Número de Chasis')}
                    {renderField('engineNumber', 'Número de Motor')}
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Fechas de Documentación</CardTitle>
                    <CardDescription>
                        Selecciona las fechas de la última y próxima renovación de los documentos importantes.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className='space-y-2 rounded-md border p-4'>
                        <h4 className='font-medium text-sm mb-4'>Revisión Técnica</h4>
                        {renderDateField('lastTechnicalRevisionDate', 'Última Revisión')}
                        {renderDateField('nextTechnicalRevisionDate', 'Próxima Revisión')}
                    </div>
                     <div className='space-y-2 rounded-md border p-4'>
                        <h4 className='font-medium text-sm mb-4'>Seguro Obligatorio (SOAP)</h4>
                        {renderDateField('lastInsuranceDate', 'Último Seguro')}
                        {renderDateField('nextInsuranceDate', 'Próximo Seguro')}
                    </div>
                     <div className='space-y-2 rounded-md border p-4'>
                        <h4 className='font-medium text-sm mb-4'>Permiso de Circulación</h4>
                        {renderDateField('lastCirculationPermitDate', 'Último Permiso')}
                        {renderDateField('nextCirculationPermitDate', 'Próximo Permiso')}
                    </div>
                </CardContent>
            </Card>

        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
                Cancelar
            </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
            {vehicle ? 'Actualizar Vehículo' : 'Guardar Vehículo'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
