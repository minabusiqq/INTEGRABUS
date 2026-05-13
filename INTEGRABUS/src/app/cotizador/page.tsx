'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, Controller, Control } from 'react-hook-form';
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
  CardFooter
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { PageShell } from '@/components/page-shell';
import { Separator } from '@/components/ui/separator';
import { Trash2, PlusCircle, Printer, Save } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { generatePrintableQuoteHTML } from '@/components/cotizador/printable-quote';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { addQuote } from '@/lib/quotes';
import { useToast } from '@/hooks/use-toast';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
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
  fechaInicio: z.string().optional(),
  consideraciones: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ServicioItemProps {
  servicioIndex: number;
  control: Control<FormValues>;
  removeServicio: (index: number) => void;
  servicios: FormValues['servicios'];
}

function ServicioItem({ servicioIndex, control, removeServicio, servicios }: ServicioItemProps) {
    const { fields: recorridosFields, append: appendRecorrido, remove: removeRecorrido } = useFieldArray({ control, name: `servicios.${servicioIndex}.recorridos`});
    const { fields: ofertasFields, append: appendOferta, remove: removeOferta } = useFieldArray({ control, name: `servicios.${servicioIndex}.ofertas`});
    const subtotal = servicios[servicioIndex]?.ofertas.reduce((sum, oferta) => sum + (Number(oferta.tarifa) || 0), 0) || 0;

    return (
      <Card>
        <CardHeader>
           <div className="flex justify-between items-center">
            <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-x-4 items-center">
              <FormField control={control} name={`servicios.${servicioIndex}.nombreServicio`} render={({ field }) => ( <FormItem><FormControl><Input className="text-xl font-bold border-0 shadow-none p-0 focus-visible:ring-0" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={control} name={`servicios.${servicioIndex}.turno`} render={({ field }) => ( <FormItem><FormControl><Input placeholder="Ej: 10x10, 4x3, Interno" className="text-lg font-semibold border-0 shadow-none p-0 focus-visible:ring-0 text-muted-foreground" {...field} /></FormControl><FormMessage /></FormItem> )}/>
            </div>
            <Button type="button" variant="destructive" size="sm" onClick={() => removeServicio(servicioIndex)}><Trash2 className="mr-2 h-4 w-4"/>Eliminar Servicio</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-lg mb-2">1. Recorridos a considerar</h4>
               {recorridosFields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-start border p-2 rounded-md relative mb-2">
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.dia`} render={({ field }) => ( <FormItem><FormLabel>Día</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.horario`} render={({ field }) => ( <FormItem><FormLabel>Horario</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.origen`} render={({ field }) => ( <FormItem><FormLabel>Origen</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.destino`} render={({ field }) => ( <FormItem><FormLabel>Destino</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={control} name={`servicios.${servicioIndex}.recorridos.${index}.comentarios`} render={({ field }) => ( <FormItem><FormLabel>Comentarios</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-5 w-5" onClick={() => removeRecorrido(index)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
              ))}
              <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => appendRecorrido({ dia: '', horario: '', origen: '', destino: '', comentarios: '' })}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Recorrido</Button>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-2">2. Oferta Económica</h4>
              {ofertasFields.map((field, index) => (
                   <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-start border p-2 rounded-md relative mb-2">
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.equipo`} render={({ field }) => ( <FormItem><FormLabel>Equipo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.servicio`} render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Servicio</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.unidad`} render={({ field }) => ( <FormItem><FormLabel>Unidad</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={control} name={`servicios.${servicioIndex}.ofertas.${index}.tarifa`} render={({ field }) => ( <FormItem><FormLabel>Tarifa (CLP)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem> )}/>
                      <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-5 w-5" onClick={() => removeOferta(index)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
              ))}
              <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => appendOferta({ equipo: '', servicio: '', unidad: '', tarifa: undefined })}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Oferta</Button>
            </div>
          </div>
        </CardContent>
        {subtotal > 0 && (
            <CardFooter className="bg-muted p-4 mt-4 rounded-b-lg">
                <div className="flex justify-end w-full items-center">
                    <span className="font-semibold text-lg">Subtotal Servicio:</span>
                    <span className="font-bold text-lg ml-4">${subtotal.toLocaleString('es-CL')}</span>
                </div>
            </CardFooter>
        )}
      </Card>
    )
}

export default function CotizadorPage() {
  const [folio, setFolio] = useState<number>(101);
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const { minabusLogoUrl } = useSettings();

  useEffect(() => {
    const fetchLastFolio = async () => {
      if (!firestore) return;
      const q = query(collection(firestore, 'quotes'), orderBy('folio', 'desc'), limit(1));
      try {
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const lastDoc = querySnapshot.docs[0];
          setFolio(lastDoc.data().folio + 1);
        }
      } catch (error) {
        console.error("Error fetching last folio, starting with 101:", error);
      }
    };
    fetchLastFolio();
  }, [firestore]);


  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      folio: folio,
      fecha: '',
      nombreContacto: '',
      razonSocial: '',
      rutCliente: '',
      servicios: [],
      tipoVehiculo: 'ambos',
      fechaInicio: '',
      consideraciones: '',
    },
  });
  
  useEffect(() => {
    form.setValue('folio', folio);
    form.setValue('fecha', format(new Date(), 'dd MMMM, yyyy', { locale: es }));
  }, [folio, form]);

  const { control, handleSubmit, watch } = form;
  const { fields: serviciosFields, append: appendServicio, remove: removeServicio } = useFieldArray({
    control,
    name: "servicios",
  });
  
  const servicios = watch('servicios') || [];
  const totalGeneral = servicios.reduce((total, servicio) => {
    return total + (servicio.ofertas?.reduce((subtotal, oferta) => subtotal + (Number(oferta.tarifa) || 0), 0) || 0);
  }, 0);


  const handlePrint = (data: FormValues) => {
    const htmlContent = generatePrintableQuoteHTML({...data, totalGeneral}, minabusLogoUrl);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };
  
  const handleSave = async (data: FormValues) => {
    if (!firestore) return;
    try {
        await addQuote(firestore, {
            ...data,
            servicios: (data.servicios || []).map(servicio => ({
              ...servicio,
              ofertas: servicio.ofertas.map(oferta => ({
                ...oferta,
                tarifa: Number(oferta.tarifa) || 0
              }))
            })),
            totalGeneral,
            status: 'Pendiente'
        });
        toast({ title: 'Cotización Guardada', description: `La cotización con folio ${data.folio} ha sido guardada.`});
        router.push('/');
    } catch(e) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar la cotización.' });
    }
  }

  return (
    <PageShell pageTitle="Módulo Cotizador" description="Crea y gestiona cotizaciones de servicios de transporte de forma profesional.">
      <Form {...form}>
        <form className="space-y-8">
          
          <Card>
            <CardHeader className="flex flex-row justify-between items-start">
              <div>
                <img src={minabusLogoUrl} alt="Minabus Logo" className="h-16 w-auto"/>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">Cotización</p>
                <p>Fecha: <span className="font-medium">{form.watch('fecha')}</span></p>
                <div className="flex items-center justify-end gap-2 mt-2">
                    <span className="font-semibold text-red-600">Ref: Cotización Servicio de Transporte. N:</span>
                    <span className="font-bold text-lg text-red-600">{form.watch('folio')}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Separator />
               <div className="pt-4 space-y-2">
                  <p className='font-semibold'>Sr.(a):</p>
                  <FormField control={control} name="nombreContacto" render={({ field }) => ( <FormItem><FormControl><Input placeholder="Nombre del contacto" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                  <FormField control={control} name="razonSocial" render={({ field }) => ( <FormItem><FormControl><Input placeholder="Razón Social de la Empresa" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                  <FormField control={control} name="rutCliente" render={({ field }) => ( <FormItem><FormControl><Input placeholder="RUT de la Empresa" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                  <p className="font-semibold">Presente</p>
               </div>
               <p className="pt-4 text-muted-foreground">De nuestra consideración, <br/> Por medio de la presente y de acuerdo a lo solicitado, hemos preparado la siguiente cotización:</p>
            </CardContent>
          </Card>
          
          {serviciosFields.map((servicioField, servicioIndex) => (
            <ServicioItem 
              key={servicioField.id}
              servicioIndex={servicioIndex}
              control={control}
              removeServicio={removeServicio}
              servicios={servicios}
            />
          ))}
          <Button type="button" variant="secondary" onClick={() => appendServicio({ nombreServicio: 'Nuevo Servicio', turno: '', recorridos: [], ofertas: [] })}><PlusCircle className="mr-2 h-4 w-4"/>Añadir Servicio a la Cotización</Button>
          
          <Card>
              <CardHeader><CardTitle>2. Tipo de Vehículo ofertado</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                  <FormField control={control} name="tipoVehiculo" render={({ field }) => ( <FormItem><FormLabel>Seleccione Tipo de Vehículo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Bus, Minibus o Ambos" /></SelectTrigger></FormControl><SelectContent><SelectItem value="bus">Bus</SelectItem><SelectItem value="minibus">Minibus</SelectItem><SelectItem value="ambos">Ambos</SelectItem></SelectContent></Select><FormMessage /></FormItem> )}/>
                  {(form.watch('tipoVehiculo') === 'bus' || form.watch('tipoVehiculo') === 'ambos') && (<div className="rounded-md border p-4"><p className="font-semibold">Bus año 2025</p><p className="text-sm text-muted-foreground">Implementado a estándar minero y full estándar Minabus. Capacidad 42 pasajeros</p></div>)}
                  {(form.watch('tipoVehiculo') === 'minibus' || form.watch('tipoVehiculo') === 'ambos') && (<div className="rounded-md border p-4"><p className="font-semibold">Minibus año 2025</p><p className="text-sm text-muted-foreground">Implementado a estándar minero y full estándar Minabus. Capacidad 15 pasajeros</p></div>)}
              </CardContent>
          </Card>
          
           <Card>
              <CardHeader><CardTitle>Detalles y Consideraciones</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <FormField control={control} name="fechaInicio" render={({ field }) => ( <FormItem><FormLabel>Fecha de Inicio</FormLabel><FormControl><Input {...field} placeholder=""/></FormControl><FormMessage /></FormItem> )} />
                <FormField control={control} name="consideraciones" render={({ field }) => ( <FormItem><FormLabel>Otras Consideraciones</FormLabel><FormControl><Textarea rows={8} {...field} placeholder=""/></FormControl><FormMessage /></FormItem> )} />
              </CardContent>
          </Card>

           <Card>
            <CardHeader><CardTitle>4. Seguros</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>Nuestra propuesta incluye los siguientes seguros:</p>
              <p><strong>a) SOAP:</strong><br/>Seguro Obligatorio de Accidentes Personales, seguro obligatorio que cubre los riesgos de muerte, invalidez y lesiones corporales que sufran las personas como consecuencia de un accidente en el cual ha intervenido el vehículo asegurado. Las coberturas son UF 300 por muerte, UF 300 por incapacidad total, hasta UF 300 por gastos médicos.</p>
              <p><strong>b) SEGURO ASIENTO PASAJERO:</strong><br/>Seguro de Asiento de Pasajero, con una cobertura por muerte o invalidez con un tope de UF 1.000 por cada pasajero. Con cobertura de gastos médicos con un tope de UF 100.</p>
              <p><strong>c) SEGURO RESPONSABILIDAD CIVIL VEHICULOS MOTORIZADOS:</strong><br/>Seguro de Responsabilidad Civil Vehicular, con una cobertura de UF 5.750 por evento para cada Bus, Taxibús y Minibús, nuestra empresa posee este seguro para cada uno de los vehículos que conforman nuestra flota.</p>
              <p><strong>d) SEGURO DE VIDA PARA CONDUCTOR MINABUS:</strong><br/>Seguro de vida para todos nuestros conductores con una cobertura de UF 600 por muerte natural, muerte accidental, desmembramiento e invalidez.</p>
            </CardContent>
          </Card>

          {totalGeneral > 0 && (
            <Card className="bg-primary text-primary-foreground">
                <CardContent className="p-4 flex justify-end items-center gap-6">
                    <p className="text-xl font-semibold">Total General (CLP):</p>
                    <p className="text-3xl font-bold">${totalGeneral.toLocaleString('es-CL')}</p>
                </CardContent>
            </Card>
          )}
          
          <Card>
              <CardContent className="pt-6">
                <div className="text-center text-sm text-muted-foreground">
                    <p>A la espera de una favorable acogida, saluda atte.</p>
                    <p className='font-semibold mt-4'>Departamento de estudios<br/>Minabus</p>
                </div>
              </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleSubmit(handlePrint)}>
              <Printer className="mr-2 h-4 w-4" />
              Imprimir
            </Button>
            <Button type="button" onClick={handleSubmit(handleSave)} disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Loader className='animate-spin mr-2' /> : <Save className="mr-2 h-4 w-4" />}
                Guardar Cotización
            </Button>
          </div>
        </form>
      </Form>
    </PageShell>
  );
}

    
