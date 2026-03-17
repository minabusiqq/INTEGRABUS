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

function normalizeDriver(driver: any) {
  if (!driver) return null;

  if (driver.id) return driver;

  if (driver._id) {
    return {
      ...driver,
      id: driver._id
    };
  }

  return driver;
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

  console.log("DRIVER NORMALIZADO:", driverNormalized);

  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<any>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      fullName: String(driverNormalized?.fullName || ''),
      rut: String(driverNormalized?.rut || ''),
      birthDate: normalizeDateForInput(driverNormalized?.birthDate),
      address: String(driverNormalized?.address || ''),
      phone: String(driverNormalized?.phone || ''),
      nationality: String(driverNormalized?.nationality || 'Chilena'),
      sex: String(driverNormalized?.sex || 'Masculino'),
      status: String(driverNormalized?.status || 'Disponible'),
      email: String(driverNormalized?.email || ''),
      licenses: Array.isArray(driverNormalized?.licenses)
        ? driverNormalized.licenses
        : [],
      licenseExpiryDate: normalizeDateForInput(driverNormalized?.licenseExpiryDate),
      nextOccupationalExamDate: normalizeDateForInput(driverNormalized?.nextOccupationalExamDate),
      proximosExamenesGranAlturaGeografica: normalizeDateForInput(driverNormalized?.proximosExamenesGranAlturaGeografica),
      proximaEvaluacionPsicolaboral: normalizeDateForInput(driverNormalized?.proximaEvaluacionPsicolaboral),
    },
  });

  useEffect(() => {
    if (driverNormalized) {
      form.reset({
        ...driverNormalized,
        birthDate: normalizeDateForInput(driverNormalized.birthDate),
        licenseExpiryDate: normalizeDateForInput(driverNormalized.licenseExpiryDate),
        nextOccupationalExamDate: normalizeDateForInput(driverNormalized.nextOccupationalExamDate),
        proximosExamenesGranAlturaGeografica: normalizeDateForInput(driverNormalized.proximosExamenesGranAlturaGeografica),
        proximaEvaluacionPsicolaboral: normalizeDateForInput(driverNormalized.proximaEvaluacionPsicolaboral),
      });
    }
  }, [driverNormalized, form]);

  async function onSubmit(values: any) {
    if (!firestore) return;

    const payload = {
      ...values,
      fullName: values.fullName?.toUpperCase(),
      rut: values.rut?.toUpperCase(),
      email: values.email?.toLowerCase(),
    };

    try {
      if (driverNormalized?.id) {
        await updateDriver(firestore, driverNormalized.id, payload);

        toast({ title: 'CONDUCTOR ACTUALIZADO' });
      } else {
        await addDriver(firestore, payload);

        toast({ title: 'CONDUCTOR REGISTRADO' });
      }

      router.push('/drivers');
      router.refresh();

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'ERROR',
        description: error.message
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-5xl mx-auto pb-20">
        <Card className="border-t-4 border-t-primary shadow-lg">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-primary" /> Datos del Personal
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            <FormField control={form.control} name="fullName" render={({ field }) => ( 
                <FormItem className="md:col-span-2">
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">Nombres y Apellidos Completos</FormLabel>
                    <FormControl><Input className="h-11 font-bold uppercase border-primary/20 bg-primary/5 focus:bg-white transition-colors" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="rut" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">RUT (ID Nacional)</FormLabel>
                    <FormControl><Input className="h-11 font-mono uppercase border-primary/20" placeholder="12.345.678-9" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
            <FormField control={form.control} name="email" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">Correo Corporativo</FormLabel>
                    <FormControl><Input type="email" className="h-11 border-primary/20" {...field} /></FormControl>
                </FormItem> 
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">Teléfono Móvil</FormLabel>
                    <FormControl><Input className="h-11 border-primary/20" {...field} /></FormControl>
                </FormItem> 
            )} />
            <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">Estado Operativo</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger className="h-11 font-bold border-primary/20"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Disponible">DISPONIBLE</SelectItem>
                      <SelectItem value="En Ruta">EN RUTA</SelectItem>
                      <SelectItem value="Enfermo con licencia médica">LICENCIA MÉDICA</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-blue-600 shadow-lg">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-blue-600" /> Control de Licencias y Exámenes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            <div className="bg-muted/20 p-4 rounded-xl border-dashed border-2">
                <label className="text-[10px] font-black uppercase text-blue-800 mb-3 block tracking-widest">Licencias Habilitadas</label>
                <div className="flex flex-wrap gap-2">
                    {LICENSE_TYPES.map((type) => (
                        <FormField key={type} control={form.control} name="licenses" render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-blue-100 hover:border-blue-300 transition-colors">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value?.includes(type)}
                                        onCheckedChange={(checked) => {
                                            const current = field.value || [];
                                            return checked
                                                ? field.onChange([...current, type])
                                                : field.onChange(current.filter((v: string) => v !== type));
                                        }}
                                    />
                                </FormControl>
                                <FormLabel className="text-xs font-black cursor-pointer leading-none pt-1">{type}</FormLabel>
                            </FormItem>
                        )} />
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <FormField control={form.control} name="licenseExpiryDate" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-red-600">Vencimiento Licencia</FormLabel>
                        <FormControl><Input type="date" className="font-bold border-red-200 h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
                <FormField control={form.control} name="nextOccupationalExamDate" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-blue-700">Próx. Ocupacional</FormLabel>
                        <FormControl><Input type="date" className="font-bold border-blue-200 h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
                <FormField control={form.control} name="proximosExamenesGranAlturaGeografica" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-blue-700">Próx. Gran Altura</FormLabel>
                        <FormControl><Input type="date" className="font-bold border-blue-200 h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
                <FormField control={form.control} name="proximaEvaluacionPsicolaboral" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-blue-700">Próx. Psicolaboral</FormLabel>
                        <FormControl><Input type="date" className="font-bold border-blue-200 h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end items-center gap-4 bg-white p-4 rounded-xl border shadow-md">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="font-bold uppercase text-xs">Cancelar</Button>
          <Button type="submit" disabled={form.formState.isSubmitting} className="px-12 font-black h-12 bg-primary hover:bg-primary/90 transition-all uppercase tracking-widest shadow-lg">
            {form.formState.isSubmitting ? <Loader className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
            Guardar Cambios
          </Button>
        </div>
      </form>
    </Form>
  );
}
