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
import { Checkbox } from '@/components/ui/checkbox';
import { Loader, Save, User as UserIcon, Briefcase } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { addDriver, updateDriver } from '@/lib/drivers';
import { driverFormSchema } from '@/lib/schemas';

const LICENSE_TYPES = ['A1', 'A2', 'A3', 'A4', 'A5', 'B', 'C', 'D', 'E'];

/**
 * Normaliza el objeto driver para asegurar que el ID y las licencias sean válidos.
 */
function normalizeDriver(driver: any) {
  if (!driver) return null;
  
  const id = driver.id || driver._id || null;
  let licenses = driver.licenses || driver.licencias || [];
  
  if (!Array.isArray(licenses)) {
    if (typeof licenses === 'object' && licenses !== null) {
      licenses = Object.keys(licenses).filter(k => licenses[k] === true);
    } else {
      licenses = [];
    }
  }

  return {
    ...driver,
    id,
    licenses
  };
}

const normalizeDateForInput = (d: any): string => {
  if (!d) return '';
  try {
    if (typeof d === 'string') return d.split('T')[0];
    if (d && typeof d === 'object' && 'toDate' in d)
      return d.toDate().toISOString().split('T')[0];
    return '';
  } catch {
    return '';
  }
};

export function DriverForm({ driver }: { driver?: any }) {
  const driverNormalized = normalizeDriver(driver);
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<any>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      fullName: '',
      rut: '',
      birthDate: '',
      address: '',
      phone: '',
      nationality: 'Chilena',
      sex: 'Masculino',
      status: 'Disponible',
      email: '',
      licenses: [],
      licenseExpiryDate: '',
      nextOccupationalExamDate: '',
      proximosExamenesGranAlturaGeografica: '',
      proximaEvaluacionPsicolaboral: '',
    },
  });

  const { isSubmitting } = form.formState;
  const currentLicenses = form.watch('licenses') || [];

  // RESET QUIRÚRGICO: Evita inyectar campos no deseados de Firestore al formulario
  useEffect(() => {
    if (!driverNormalized) return;

    form.reset({
      fullName: String(driverNormalized.fullName || ""),
      rut: String(driverNormalized.rut || ""),
      birthDate: normalizeDateForInput(driverNormalized.birthDate),
      address: String(driverNormalized.address || ""),
      phone: String(driverNormalized.phone || ""),
      nationality: String(driverNormalized.nationality || "Chilena"),
      sex: String(driverNormalized.sex || "Masculino"),
      status: String(driverNormalized.status || "Disponible"),
      email: String(driverNormalized.email || ""),
      licenses: Array.isArray(driverNormalized.licenses) ? driverNormalized.licenses : [],
      licenseExpiryDate: normalizeDateForInput(driverNormalized.licenseExpiryDate),
      nextOccupationalExamDate: normalizeDateForInput(driverNormalized.nextOccupationalExamDate),
      proximosExamenesGranAlturaGeografica: normalizeDateForInput(driverNormalized.proximosExamenesGranAlturaGeografica),
      proximaEvaluacionPsicolaboral: normalizeDateForInput(driverNormalized.proximaEvaluacionPsicolaboral),
    });
  }, [driverNormalized, form]);

  const toggleLicencia = (tipo: string) => {
    const list = Array.isArray(currentLicenses) ? currentLicenses : [];
    if (list.includes(tipo)) {
      form.setValue('licenses', list.filter(l => l !== tipo));
    } else {
      form.setValue('licenses', [...list, tipo]);
    }
  };

  async function onSubmit(values: any) {
    if (!firestore) return;

    const payload = {
      ...values,
      fullName: String(values.fullName || "").toUpperCase(),
      rut: String(values.rut || "").toUpperCase(),
      email: String(values.email || "").toLowerCase(),
    };

    try {
      if (driverNormalized?.id) {
        await updateDriver(firestore, driverNormalized.id, payload);
        toast({ title: 'REGISTRO ACTUALIZADO' });
      } else {
        await addDriver(firestore, payload);
        toast({ title: 'CONDUCTOR REGISTRADO' });
      }
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'ERROR AL GUARDAR',
        description: error.message
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-20">
        <Card className="border-t-4 border-t-primary shadow-md">
          <CardHeader className="bg-muted/10 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-primary" /> Información de Identificación
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => ( 
                <FormItem className="md:col-span-2">
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Nombre Completo</FormLabel>
                    <FormControl><Input className="uppercase font-bold h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="rut" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">RUT</FormLabel>
                    <FormControl><Input className="uppercase font-mono font-bold h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="email" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Email</FormLabel>
                    <FormControl><Input type="email" className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Teléfono</FormLabel>
                    <FormControl><Input className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Estado</FormLabel>
                  <Select onValueChange={field.onChange} value={String(field.value)}>
                    <FormControl><SelectTrigger className="h-11 font-bold"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Disponible">DISPONIBLE</SelectItem>
                      <SelectItem value="En Ruta">EN RUTA</SelectItem>
                      <SelectItem value="Enfermo con licencia médica">LICENCIA MÉDICA</SelectItem>
                      <SelectItem value="En proceso de exámenes para aprobación">EN PROCESO EXÁMENES</SelectItem>
                      <SelectItem value="En proceso de acreditación">EN ACREDITACIÓN</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
             <FormField control={form.control} name="address" render={({ field }) => ( 
                <FormItem className="md:col-span-2">
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Dirección</FormLabel>
                    <FormControl><Input className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
             <FormField control={form.control} name="birthDate" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">F. Nacimiento</FormLabel>
                    <FormControl><Input type="date" className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-blue-600 shadow-md">
          <CardHeader className="bg-muted/10 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-blue-600" /> Control de Licencias y Exámenes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            <div className="p-5 rounded-xl border-2 border-dashed bg-slate-50">
                <div className="flex flex-wrap gap-3">
                    {LICENSE_TYPES.map((type) => (
                        <div key={type} className="flex items-center space-x-2 bg-white px-4 py-2.5 rounded-lg border shadow-sm">
                            <Checkbox
                                id={`lic-${type}`}
                                checked={Array.isArray(currentLicenses) && currentLicenses.includes(type)}
                                onCheckedChange={() => toggleLicencia(type)}
                            />
                            <label htmlFor={`lic-${type}`} className="text-xs font-black cursor-pointer uppercase">{type}</label>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <FormField control={form.control} name="licenseExpiryDate" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[9px] font-black uppercase">Venc. Licencia</FormLabel><FormControl><Input type="date" className="h-11" {...field} /></FormControl></FormItem> 
                )} />
                <FormField control={form.control} name="nextOccupationalExamDate" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[9px] font-black uppercase">Prox. Ocupacional</FormLabel><FormControl><Input type="date" className="h-11" {...field} /></FormControl></FormItem> 
                )} />
                <FormField control={form.control} name="proximosExamenesGranAlturaGeografica" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[9px] font-black uppercase">Prox. Gran Altura</FormLabel><FormControl><Input type="date" className="h-11" {...field} /></FormControl></FormItem> 
                )} />
                <FormField control={form.control} name="proximaEvaluacionPsicolaboral" render={({ field }) => ( 
                    <FormItem><FormLabel className="text-[9px] font-black uppercase">Prox. Psicolaboral</FormLabel><FormControl><Input type="date" className="h-11" {...field} /></FormControl></FormItem> 
                )} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 p-6 bg-white border rounded-xl shadow-xl">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="font-bold uppercase text-xs">Cancelar</Button>
          <Button type="submit" disabled={isSubmitting} className="px-12 font-black h-12 uppercase tracking-widest text-sm bg-primary text-white">
            {isSubmitting ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
            {driverNormalized?.id ? 'Actualizar Registro' : 'Registrar Conductor'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
