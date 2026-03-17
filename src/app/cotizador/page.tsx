'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, Control } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { PageShell } from '@/components/page-shell';
import { Trash2, PlusCircle, Printer, Save, Loader2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import { useState, useEffect, Suspense, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { generatePrintableQuoteHTML } from '@/components/cotizador/printable-quote';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { addQuote, updateQuote } from '@/lib/quotes';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSettings } from '@/firebase/settings-provider';

const recorridoSchema = z.object({
  dia: z.string().optional(),
  horario: z.string().optional(),
  origen: z.string().optional(),
  destino: z.string().optional(),
  comentarios: z.string().optional(),
});

const ofertaSchema = z.object({
  equipo: z.string().optional(),
  servicio: z.string().optional(),
  unidad: z.string().optional(),
  tarifa: z.coerce.number().optional(),
});

const servicioSchema = z.object({
  nombreServicio: z.string().optional(),
  turno: z.string().optional(),
  recorridos: z.array(recorridoSchema),
  ofertas: z.array(ofertaSchema),
});

const formSchema = z.object({
  folio: z.number(),
  fecha: z.string(),
  nombreContacto: z.string().optional(),
  razonSocial: z.string().optional(),
  rutCliente: z.string().optional(),
  servicios: z.array(servicioSchema),
  tipoVehiculo: z.string().optional(),
  descVehiculoBus: z.string().optional(),
  descVehiculoMinibus: z.string().optional(),
  fechaInicio: z.string().optional(),
  consideraciones: z.string().optional(),
  totalGeneral: z.coerce.number().default(0),
  status: z.enum(['Pendiente', 'Aceptada', 'Rechazada', 'Facturada', 'Pagada']).default('Pendiente'),
});

type FormValues = z.infer<typeof formSchema>;

function ServicioItem({ servicioIndex, control, removeServicio }: { servicioIndex: number; control: Control<FormValues>; removeServicio: (index: number) => void; }) {
    const { fields: recorridosFields, append: appendRecorrido, remove: removeRecorrido } = useFieldArray({ control, name: `servicios.${servicioIndex}.recorridos`});
    const { fields: ofertasFields, append: appendOferta, remove: removeOferta } = useFieldArray({ control, name: `servicios.${servicioIndex}.ofertas`});

    return (
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
           <div className="flex justify-between items-center">
            <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-x-4 items-center">
              <FormField control={control} name={`servicios.${servicioIndex}.nombreServicio`} render={({ field }) => ( <FormItem><FormControl><Input className="text-xl font-bold border-0 shadow-none p-0 focus-visible:ring-0" {...field} placeholder="Nombre del Servicio" /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={control} name={`servicios.${servicioIndex}.turno`} render={({ field }) => ( <FormItem><FormControl><Input placeholder="Turno (Ej: 10x10)" className="text-lg font-semibold border-0 shadow-none p-0 focus-visible:ring-0 text-muted-foreground" {...field} /></FormControl><FormMessage /></FormItem> )}/>
            </div>
            <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => removeServicio(servicioIndex)}><Trash2 className="mr-2 h-4 w-4"/>Quitar</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-sm text-primary uppercase tracking-wider mb-2">1. Recorridos a considerar</h4>
               <div className="space-y-2">
               {recorridosFields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-start border p-2 rounded-md relative group">
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.dia`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Día</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.horario`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Horario</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.origen`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Origen</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.destino`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Destino</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.comentarios`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Comentarios</FormLabel><FormControl><Textarea className="min-h-[32px] h-8 text-xs py-1" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeRecorrido(index)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
              ))}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-2 text-[10px] h-7" onClick={() => appendRecorrido({ dia: '', horario: '', origen: '', destino: '', comentarios: '' })}><PlusCircle className="mr-2 h-3 w-3"/>Añadir Recorrido</Button>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-primary uppercase tracking-wider mb-2">2. Oferta Económica</h4>
              <div className="space-y-2">
              {ofertasFields.map((field, index) => (
                   <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-start border p-2 rounded-md relative group">
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.equipo`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Equipo</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.servicio`} render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel className="text-[10px]">Servicio</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.unidad`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Unidad</FormLabel><FormControl><Input className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.tarifa`} render={({ field }) => ( <FormItem><FormLabel className="text-[10px]">Tarifa (CLP)</FormLabel><FormControl><Input type="number" className="h-8 text-xs" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeOferta(index)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
              ))}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-2 text-[10px] h-7" onClick={() => appendOferta({ equipo: '', servicio: '', unidad: '', tarifa: undefined })}><PlusCircle className="mr-2 h-3 w-3"/>Añadir Oferta</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
}

function CotizadorForm() {
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');
  const { minabusLogoUrl } = useSettings();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      folio: 0,
      fecha: format(new Date(), 'dd MMMM, yyyy', { locale: es }),
      nombreContacto: '',
      razonSocial: '',
      rutCliente: '',
      servicios: [],
      tipoVehiculo: 'ambos',
      descVehiculoBus: '',
      descVehiculoMinibus: '',
      fechaInicio: '',
      consideraciones: '',
      totalGeneral: 0,
      status: 'Pendiente',
    },
  });

  const { control, handleSubmit, watch, reset, setValue } = form;
  const { fields: serviciosFields, append: appendServicio, remove: removeServicio } = useFieldArray({ control, name: "servicios" });
  const tipoVehiculoValue = watch('tipoVehiculo');
  const allServicios = watch('servicios') || [];

  // CALCULO AUTOMATICO DE TOTAL
  const calculatedTotal = useMemo(() => {
    return allServicios.reduce((total, s) => {
      const sub = s.ofertas?.reduce((sum, o) => sum + (Number(o.tarifa) || 0), 0) || 0;
      return total + sub;
    }, 0);
  }, [allServicios]);

  useEffect(() => {
    setValue('totalGeneral', calculatedTotal);
  }, [calculatedTotal, setValue]);

  useEffect(() => {
    const initData = async () => {
      if (!firestore) return;
      if (editId) {
        const docSnap = await getDoc(doc(firestore, 'quotes', editId));
        if (docSnap.exists()) {
            const data = docSnap.data();
            reset({
                ...data,
                status: data.status || 'Pendiente'
            } as FormValues);
        }
      } else {
        const q = query(collection(firestore, 'quotes'), orderBy('folio', 'desc'), limit(1));
        const snap = await getDocs(q);
        const nextFolioNum = snap.empty ? 101 : (snap.docs[0].data().folio || 100) + 1;
        setValue('folio', nextFolioNum);
      }
      setLoading(false);
    };
    initData();
  }, [firestore, editId, reset, setValue]);

  const onSaveQuote = async (formData: FormValues) => {
    if (!firestore) return;
    try {
      // Forzar status en Pendiente para nuevas cotizaciones si no viene
      const finalData = {
          ...formData,
          status: formData.status || 'Pendiente'
      };

      if (editId) {
          await updateQuote(firestore, editId, finalData as any);
      } else {
          await addQuote(firestore, finalData as any);
      }
      toast({ title: 'Cotización guardada exitosamente' });
      router.push('/historial-cotizaciones');
    } catch (e) { 
        toast({ variant: 'destructive', title: 'Error al guardar la cotización' }); 
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <PageShell 
        pageTitle={editId ? `Editando Cotización #${watch('folio')}` : "Módulo Cotizador"} 
        description="Crea y gestiona cotizaciones de servicios de transporte de forma profesional."
    >
      <Form {...form}>
        <form onSubmit={handleSubmit(onSaveQuote)} className="max-w-5xl mx-auto space-y-8 pb-20">
          <Card>
            <CardHeader className="flex flex-row justify-between items-start">
              <img src={minabusLogoUrl} alt="Logo Minabus" className="h-16 w-auto" />
              <div className="text-right">
                <p className="font-bold text-lg text-primary">Cotización #{watch('folio')}</p>
                <p className="text-xs text-muted-foreground">{watch('fecha')}</p>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <FormField control={control} name="nombreContacto" render={({ field }) => ( <FormItem><FormLabel>Nombre Contacto</FormLabel><FormControl><Input {...field} placeholder="Sr.(a) Juan Pérez" /></FormControl></FormItem> )}/>
              <FormField control={control} name="razonSocial" render={({ field }) => ( <FormItem><FormLabel>Empresa / Razón Social</FormLabel><FormControl><Input {...field} placeholder="Nombre de la empresa" /></FormControl></FormItem> )}/>
              <FormField control={control} name="rutCliente" render={({ field }) => ( <FormItem><FormLabel>RUT Empresa</FormLabel><FormControl><Input {...field} placeholder="12.345.678-9" /></FormControl></FormItem> )}/>
            </CardContent>
          </Card>

          {serviciosFields.map((field, index) => (
            <ServicioItem key={field.id} servicioIndex={index} control={control} removeServicio={removeServicio} />
          ))}

          <Button type="button" variant="outline" className="w-full border-dashed border-primary/50 text-primary hover:bg-primary/5" onClick={() => appendServicio({ nombreServicio: 'Nuevo Servicio', turno: '', recorridos: [], ofertas: [] })}>
            <PlusCircle className="mr-2 h-4 w-4" /> Añadir Otro Servicio a la Cotización
          </Button>

          <Card>
            <CardHeader><CardTitle className="text-base">3. Configuración de Vehículos y Plazos</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={control} name="tipoVehiculo" render={({ field }) => ( <FormItem><FormLabel>Seleccionar Tipo de Vehículo</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="¿Qué vehículos ofertar?" /></SelectTrigger></FormControl><SelectContent><SelectItem value="bus">Bus</SelectItem><SelectItem value="minibus">Minibus</SelectItem><SelectItem value="ambos">Ambos (Bus y Minibus)</SelectItem></SelectContent></Select></FormItem> )}/>
              {(tipoVehiculoValue === 'bus' || tipoVehiculoValue === 'ambos') && (
                <FormField control={control} name="descVehiculoBus" render={({ field }) => ( <FormItem><FormLabel>Descripción Manual: Bus</FormLabel><FormControl><Textarea {...field} placeholder="Detalla aquí las características del bus..." /></FormControl></FormItem> )}/>
              )}
              {(tipoVehiculoValue === 'minibus' || tipoVehiculoValue === 'ambos') && (
                <FormField control={control} name="descVehiculoMinibus" render={({ field }) => ( <FormItem><FormLabel>Descripción Manual: Minibus</FormLabel><FormControl><Textarea {...field} placeholder="Detalla aquí las características del minibus..." /></FormControl></FormItem> )}/>
              )}
              <FormField control={control} name="fechaInicio" render={({ field }) => ( <FormItem><FormLabel>Fecha Inicio Tentativa</FormLabel><FormControl><Input {...field} placeholder="Ej: A confirmar por el cliente" /></FormControl></FormItem> )}/>
              <FormField control={control} name="consideraciones" render={({ field }) => ( <FormItem><FormLabel>Otras Consideraciones (Texto Libre)</FormLabel><FormControl><Textarea rows={6} {...field} placeholder="Escribe aquí consideraciones..." /></FormControl></FormItem> )}/>
            </CardContent>
          </Card>

          <Card className="bg-primary text-primary-foreground shadow-lg">
            <CardContent className="p-6 flex justify-end items-center gap-4">
              <span className="font-bold text-lg uppercase tracking-tight">TOTAL GENERAL (CLP):</span>
              <FormField control={control} name="totalGeneral" render={({ field }) => ( <FormItem className="space-y-0"><FormControl><Input type="number" className="h-12 w-48 text-xl font-black text-primary bg-white border-0 focus-visible:ring-0" {...field} /></FormControl></FormItem> )}/>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={handleSubmit((d) => {
                const html = generatePrintableQuoteHTML(d, minabusLogoUrl);
                const win = window.open('', '_blank');
                if(win) {
                    win.document.write(html);
                    win.document.close();
                    setTimeout(() => win.print(), 500);
                }
            })}><Printer className="mr-2 h-4 w-4" /> Vista Previa</Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />} 
                Guardar Cotización
            </Button>
          </div>
        </form>
      </Form>
    </PageShell>
  );
}

export default function CotizadorPage() { 
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>}>
            <CotizadorForm />
        </Suspense>
    ); 
}