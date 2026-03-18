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
 * Normaliza fechas provenientes de Firestore (Timestamps o Strings) 
 * a formato YYYY-MM-DD para compatibilidad con inputs date.
 */
const normalizeDateForInput = (d: any): string => {
  if (!d) return '';
  try {
    if (typeof d === 'string') return d.split('T')[0];
    if (d && typeof d === 'object') {
      if ('toDate' in d && typeof d.toDate === 'function') {
        return d.toDate().toISOString().split('T')[0];
      }
      if (d.seconds !== undefined) {
        return new Date(d.seconds * 1000).toISOString().split('T')[0];
      }
    }
    return '';
  } catch {
    return '';
  }
};

/**
 * FUNCIÓN UNIVERSAL DE NORMALIZACIÓN
 * Filtra los datos de entrada para que solo pasen campos válidos al formulario.
 * Previene errores de 'indexOf' al asegurar tipos correctos.
 */
function normalizeDriverData(driver: any) {
  if (!driver) return null;
  
  return {
    fullName: driver?.fullName ?? "",
    rut: driver?.rut ?? "",
    birthDate: normalizeDateForInput(driver?.birthDate),
    address: driver?.address ?? "",
    phone: driver?.phone ?? "",
    nationality: driver?.nationality ?? "Chilena",
    sex: driver?.sex ?? "Masculino",
    status: driver?.status ?? "Disponible",
    email: driver?.email ?? "",

    licenses: Array.isArray(driver?.licenses)
      ? driver.licenses
      : [],

    licenseExpiryDate: normalizeDateForInput(driver?.licenseExpiryDate),
    nextOccupationalExamDate: normalizeDateForInput(driver?.nextOccupationalExamDate),
    proximosExamenesGranAlturaGeografica: normalizeDateForInput(driver?.proximosExamenesGranAlturaGeografica),
    proximaEvaluacionPsicolaboral: normalizeDateForInput(driver?.proximaEvaluacionPsicolaboral)
  };
}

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
      licenses: [],
      licenseExpiryDate: "",
      nextOccupationalExamDate: "",
      proximosExamenesGranAlturaGeografica: "",
      proximaEvaluacionPsicolaboral: "",
    },
  });

  // Sincronización Blindada: Normalizamos antes de resetear el formulario
  useEffect(() => {
    if (driver) {
      const normalized = normalizeDriverData(driver);
      if (normalized) {
        form.reset(normalized);
      }
    }
  }, [driver, form]);

  async function onSubmit(values: any) {
    if (!firestore) return;

    try {
      if (driver?.id) {
        await updateDriver(firestore, driver.id, values);
        toast({ title: 'ÉXITO', description: 'Conductor actualizado correctamente.' });
      } else {
        await addDriver(firestore, values);
        toast({ title: 'ÉXITO', description: 'Conductor registrado correctamente.' });
      }
      router.push('/drivers');
      router.refresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'ERROR DE SISTEMA',
        description: error.message || 'No se pudo guardar la información.'
      });
    }
  }

  const { isSubmitting } = form.formState;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-5xl mx-auto pb-20 px-4 sm:px-6">
        <Card className="border-t-4 border-t-primary shadow-md">
          <CardHeader className="bg-muted/10 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-primary" /> Ficha de Identificación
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
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Email de Contacto</FormLabel>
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
                  <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Estado Operativo</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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
             <FormField control={form.control} name="nationality" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Nacionalidad</FormLabel>
                    <FormControl><Input className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
             <FormField control={form.control} name="address" render={({ field }) => ( 
                <FormItem className="md:col-span-2">
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Dirección Particular</FormLabel>
                    <FormControl><Input className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
             <FormField control={form.control} name="birthDate" render={({ field }) => ( 
                <FormItem>
                    <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Fecha Nacimiento</FormLabel>
                    <FormControl><Input type="date" className="h-11" {...field} /></FormControl>
                    <FormMessage />
                </FormItem> 
            )} />
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-blue-600 shadow-md">
          <CardHeader className="bg-muted/10 border-b">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-blue-600" /> Control Documental y Licencias
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            <div className="p-5 rounded-xl border-2 border-dashed bg-slate-50">
                <label className="text-[10px] font-black uppercase text-blue-800 mb-4 block tracking-wider">Licencias de Conducir Habilitadas</label>
                <div className="flex flex-wrap gap-3">
                    {LICENSE_TYPES.map((type) => (
                        <FormField key={type} control={form.control} name="licenses" render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 bg-white px-4 py-2.5 rounded-lg border shadow-sm hover:border-primary/50 transition-colors">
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
                                <FormLabel className="text-xs font-black cursor-pointer leading-none pr-2">{type}</FormLabel>
                            </FormItem>
                        )} />
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <FormField control={form.control} name="licenseExpiryDate" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-red-600">Venc. Licencia</FormLabel>
                        <FormControl><Input type="date" className="font-bold h-11 border-red-100" {...field} /></FormControl>
                    </FormItem> 
                )} />
                <FormField control={form.control} name="nextOccupationalExamDate" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-blue-700">Prox. Ocupacional</FormLabel>
                        <FormControl><Input type="date" className="font-bold h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
                <FormField control={form.control} name="proximosExamenesGranAlturaGeografica" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-blue-700">Prox. Gran Altura</FormLabel>
                        <FormControl><Input type="date" className="font-bold h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
                <FormField control={form.control} name="proximaEvaluacionPsicolaboral" render={({ field }) => ( 
                    <FormItem>
                        <FormLabel className="text-[9px] font-black uppercase text-blue-700">Prox. Psicolaboral</FormLabel>
                        <FormControl><Input type="date" className="font-bold h-11" {...field} /></FormControl>
                    </FormItem> 
                )} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 p-6 bg-white border rounded-xl shadow-xl">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="font-bold uppercase text-xs">Cancelar</Button>
          <Button type="submit" disabled={isSubmitting} className="px-12 font-black h-12 uppercase tracking-widest text-sm shadow-lg hover:scale-105 transition-transform">
            {isSubmitting ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
            {driver?.id ? 'Actualizar Registro' : 'Registrar Conductor'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
