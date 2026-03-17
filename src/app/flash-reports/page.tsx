'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Share2, Printer, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { PageShell } from '@/components/page-shell';
import { useSettings } from '@/firebase/settings-provider';
import { useEffect } from 'react';

const vehicles = [
    { id: 'B101', licensePlate: 'VFKZ-32' },
    { id: 'B102', licensePlate: 'VFKZ-29' },
    { id: 'B103', licensePlate: 'VPHT-98' },
    { id: 'B104', licensePlate: 'VPHV-27' },
    { id: 'M101', licensePlate: 'VCFJ74' },
    { id: 'M102', licensePlate: 'VCFJ73' },
];

const workers = [
    { id: '12.395.920-5', name: 'LIDIA SUSANA ALMENDARES MERCADO' },
    { id: '10.290.262-9', name: 'ERNESTO SIMON GOMEZ MAMANI' },
    { id: '14.103.703-k', name: 'JAVIER ISAIAS FIGUEROA ZARATE' },
    { id: '12.436.101-k', name: 'JUAN ARNOLDO LECAROS GALVEZ' },
    { id: '9.927.173-6', name: 'LUIS SEGUNDO ARAYA FRITIS' },
    { id: '6.590.682-1', name: 'GUILLERMO RICARDO BRAVO GODOY' },
    { id: '6.088.942-2', name: 'MARIO OLGUIN MARTINEZ' },
    { id: '10.631.154-4', name: 'MARCELO ISMAEL OTAIZA VARAS' },
    { id: '7.488.223-4', name: 'CARLOS RODOLFO VALENZUELA SEURA' },
    { id: '11.821.831-0', name: 'JOHN ALEX ANGULO GONZALEZ' },
];

const formSchema = z.object({
  contrato: z.string().min(1, 'El contrato es requerido'),
  vehiculo: z.string().min(1, 'El vehículo es requerido'),
  patente: z.string().min(1, 'La patente es requerida'),
  trabajador: z.string().min(1, 'El trabajador es requerido'),
  supervisor: z.string().min(1, 'El supervisor es requerido'),
  realizadoPor: z.string().min(1, 'Este campo es requerido'),
  fecha: z.string().min(1, 'La fecha es requerida'),
  tipoIncidente: z.string().min(1, 'El tipo de incidente es requerido'),
  lugar: z.string().min(1, 'El lugar es requerido'),
  pasajerosLesionados: z.string().min(1, 'Indicar pasajeros lesionados es requerido'),
  gravedad: z.string().min(1, 'La gravedad es requerida'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  accionInmediata: z.string().min(1, 'La acción inmediata es requerida'),
  consecuencias: z.string().min(1, 'Las consecuencias son requeridas'),
  tipoFalla: z.string().min(1, 'El tipo de falla es requerido'),
  responsable: z.string().min(1, 'El responsable es requerido'),
  impacto: z.string().min(1, 'El impacto es requerido'),
  tiempoAtraso: z.string().min(1, 'El tiempo de atraso es requerido'),
  dano: z.string().min(1, 'El daño es requerido'),
  vehiculoReemplazo: z.string().min(1, 'El vehículo de reemplazo es requerido'),
  danoEquipo: z.string().min(1, 'El daño a equipo es requerido'),
  tiempoPerdido: z.string().min(1, 'El tiempo perdido es requerido'),
  parteCuerpo: z.string().min(1, 'La parte del cuerpo es requerida'),
  detalleParteCuerpo: z.string().min(1, 'El detalle de la parte del cuerpo es requerida'),
});

type FlashReportValues = z.infer<typeof formSchema>;

export default function FlashReportPage() {
  const { minabusLogoUrl } = useSettings();
  const form = useForm<FlashReportValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contrato: '',
      vehiculo: '',
      patente: '',
      trabajador: '',
      supervisor: '',
      realizadoPor: '',
      fecha: '',
      tipoIncidente: '',
      lugar: '',
      pasajerosLesionados: '0',
      gravedad: '',
      descripcion: '',
      accionInmediata: '',
      consecuencias: '',
      tipoFalla: '',
      responsable: '',
      impacto: '',
      tiempoAtraso: '0',
      dano: '',
      vehiculoReemplazo: 'No Aplica',
      danoEquipo: '',
      tiempoPerdido: '0',
      parteCuerpo: '',
      detalleParteCuerpo: '',
    },
  });
  
  const { watch, setValue, getValues } = form;

  useEffect(() => {
    setValue('fecha', format(new Date(), 'yyyy-MM-dd'));
  }, [setValue]);

  const handlePrint = () => {
    const formData = getValues();
    const worker = workers.find(w => w.id === formData.trabajador) || { name: '', id: '' };
    const incidentDate = formData.fecha ? new Date(formData.fecha + 'T00:00:00').toLocaleDateString('es-CL') : 'N/A';
    const generationDate = new Date().toLocaleString('es-CL', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    
    const printContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>REPORTE FLASH - INTEGRABUS</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Arial', sans-serif; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 15mm; background: white; color: #000; font-size: 11pt; line-height: 1.4; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 4px solid #1A4A8D; }
        .logo-section { flex: 1; }
        .title-section { flex: 2; text-align: right; }
        .main-title { color: #1A4A8D; font-size: 22pt; font-weight: bold; margin-bottom: 10px; text-transform: uppercase; }
        .date-box { background: #f0f8ff; padding: 8px 15px; border-radius: 5px; display: inline-block; border: 1px solid #36a9e1; font-weight: bold; font-size: 11pt; }
        .section { margin-bottom: 20px; page-break-inside: avoid; }
        .section-title { background: linear-gradient(to right, #1A4A8D, #36a9e1); color: white; padding: 8px 12px; font-size: 13pt; font-weight: bold; margin-bottom: 12px; border-radius: 4px; }
        .fields-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px 20px; padding: 0 10px; }
        .field { margin-bottom: 10px; }
        .field-label { font-weight: bold; color: #1A4A8D; margin-bottom: 4px; font-size: 9pt; text-transform: uppercase; }
        .field-value { padding: 8px; border: 1px solid #ddd; border-radius: 4px; background: #f9f9f9; min-height: 36px; font-size: 11pt; display: flex; align-items: center; }
        .full-width { grid-column: 1 / -1; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #1A4A8D; text-align: center; font-size: 9pt; color: #666; }
        .no-break { page-break-inside: avoid; break-inside: avoid; }
        @media print {
            body { transform: scale(1); width: 210mm; height: auto; margin: 0; padding: 15mm; }
            .no-print { display: none; }
            @page { size: A4; margin: 15mm; }
        }
    </style>
</head>
<body>
    <div class="header no-break">
        <div class="logo-section">
            <img src="${minabusLogoUrl}" alt="Integrabus Logo" style="width: 180px; height: auto;">
        </div>
        <div class="title-section">
            <h1 class="main-title">Reporte Flash de Incidente</h1>
            <div class="date-box"><strong>FECHA INCIDENTE:</strong> ${incidentDate}</div>
        </div>
    </div>
    <div class="section no-break">
        <div class="section-title">INFORMACIÓN GENERAL</div>
        <div class="fields-grid">
            <div class="field"><div class="field-label">Contrato</div><div class="field-value">${formData.contrato || '—'}</div></div>
            <div class="field"><div class="field-label">Vehículo | Patente</div><div class="field-value">${formData.vehiculo || ''} | ${formData.patente || ''}</div></div>
            <div class="field"><div class="field-label">Trabajador | RUT</div><div class="field-value">${worker.name || ''} | ${worker.id || formData.trabajador || ''}</div></div>
            <div class="field"><div class="field-label">Supervisor</div><div class="field-value">${formData.supervisor || '—'}</div></div>
            <div class="field full-width"><div class="field-label">Realizado Por</div><div class="field-value">${formData.realizadoPor || '—'}</div></div>
        </div>
    </div>
    <div class="section no-break">
        <div class="section-title">DETALLES DEL INCIDENTE</div>
        <div class="fields-grid">
            <div class="field"><div class="field-label">Tipo de Incidente</div><div class="field-value">${formData.tipoIncidente || '—'}</div></div>
            <div class="field"><div class="field-label">Lugar</div><div class="field-value">${formData.lugar || '—'}</div></div>
            <div class="field"><div class="field-label">Pasajeros Lesionados</div><div class="field-value">${formData.pasajerosLesionados || '0'}</div></div>
            <div class="field"><div class="field-label">Gravedad</div><div class="field-value">${formData.gravedad || '—'}</div></div>
            <div class="field"><div class="field-label">Parte del Cuerpo</div><div class="field-value">${formData.parteCuerpo || '—'}</div></div>
            <div class="field"><div class="field-label">Detalle</div><div class="field-value">${formData.detalleParteCuerpo || '—'}</div></div>
            <div class="field full-width"><div class="field-label">Descripción del Incidente</div><div class="field-value" style="min-height: 80px; align-items: flex-start;">${formData.descripcion || '—'}</div></div>
        </div>
    </div>
    <div class="section no-break">
        <div class="section-title">ACCIÓN Y CONSECUENCIAS</div>
        <div class="fields-grid">
            <div class="field full-width"><div class="field-label">Acción Inmediata</div><div class="field-value" style="min-height: 60px; align-items: flex-start;">${formData.accionInmediata || '—'}</div></div>
            <div class="field full-width"><div class="field-label">Consecuencias</div><div class="field-value" style="min-height: 60px; align-items: flex-start;">${formData.consecuencias || '—'}</div></div>
            <div class="field"><div class="field-label">Responsable</div><div class="field-value">${formData.responsable || '—'}</div></div>
            <div class="field"><div class="field-label">Impacto</div><div class="field-value">${formData.impacto || '—'}</div></div>
        </div>
    </div>
    <div class="section no-break">
        <div class="section-title">IMPACTO OPERACIONAL</div>
        <div class="fields-grid">
            <div class="field"><div class="field-label">Tipo de Falla</div><div class="field-value">${formData.tipoFalla || '—'}</div></div>
            <div class="field"><div class="field-label">Daño al Vehículo</div><div class="field-value">${formData.dano || '—'}</div></div>
            <div class="field"><div class="field-label">Daño a Equipo</div><div class="field-value">${formData.danoEquipo || '—'}</div></div>
            <div class="field"><div class="field-label">Tiempo de Atraso</div><div class="field-value">${formData.tiempoAtraso || '—'}</div></div>
            <div class="field"><div class="field-label">Tiempo Perdido</div><div class="field-value">${formData.tiempoPerdido || '—'}</div></div>
            <div class="field"><div class="field-label">Vehículo de Reemplazo</div><div class="field-value">${formData.vehiculoReemplazo || '—'}</div></div>
        </div>
    </div>
    <div class="footer no-break">
        <strong>Documento Oficial - IntegraBus</strong><br>
        Generado el ${generationDate}<br>
        <em style="font-size: 8pt;">Cualquier alteración invalida este documento</em>
    </div>
</body>
</html>
`;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 500);
    }
  };

  const handleVehicleChange = (vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (vehicle) {
        setValue('vehiculo', vehicleId);
        setValue('patente', vehicle.licensePlate);
    }
  }

  const handlePatenteChange = (licensePlate: string) => {
      const vehicle = vehicles.find(v => v.licensePlate === licensePlate);
      if (vehicle) {
          setValue('vehiculo', vehicle.id);
          setValue('patente', licensePlate);
      }
  }

  const handleShare = (values: FlashReportValues) => {
    const worker = workers.find(w => w.id === values.trabajador);
    const workerName = worker ? worker.name : values.trabajador;
    const vehicleName = `Bus ${values.vehiculo} (${values.patente})`;

    const message = `*REPORTE FLASH DE INCIDENTE - INTEGRABUS*
    \n*Contrato:* ${values.contrato}
    \n*Fecha:* ${format(new Date(values.fecha + 'T00:00:00'), "dd 'de' MMMM, yyyy", { locale: es })}
    \n*Vehículo:* ${vehicleName}
    \n*Trabajador:* ${workerName}
    \n*Supervisor:* ${values.supervisor}
    \n*Realizado por:* ${values.realizadoPor}
    \n----------------------------------
    \n*DETALLES DEL INCIDENTE*
    \n*Tipo:* ${values.tipoIncidente}
    \n*Lugar:* ${values.lugar}
    \n*Descripción:* ${values.descripcion}
    \n*Pasajeros Lesionados:* ${values.pasajerosLesionados}
    \n*Gravedad:* ${values.gravedad}
    \n*Parte del Cuerpo Afectada:* ${values.parteCuerpo} - ${values.detalleParteCuerpo}
    \n----------------------------------
    \n*ACCIÓN Y CONSECUENCIAS*
    \n*Acción Inmediata:* ${values.accionInmediata}
    \n*Consecuencias:* ${values.consecuencias}
    \n*Responsable:* ${values.responsable}
    \n*Impacto:* ${values.impacto}
    \n----------------------------------
    \n*IMPACTO OPERACIONAL*
    \n*Tipo de Falla:* ${values.tipoFalla}
    \n*Daño al Vehículo:* ${values.dano}
    \n*Daño a Equipo:* ${values.danoEquipo}
    \n*Vehículo de Reemplazo:* ${values.vehiculoReemplazo}
    \n*Tiempo de Atraso:* ${values.tiempoAtraso}
    \n*Tiempo Perdido:* ${values.tiempoPerdido}
    `;

    const whatsappUrl = `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };
  
  return (
    <PageShell pageTitle="" >
      <div className="space-y-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleShare)} className="space-y-8">
            <Card>
              <CardHeader><CardTitle>Información General</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField name="contrato" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Contrato</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="vehiculo" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Vehículo</FormLabel><Select onValueChange={handleVehicleChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Seleccione un vehículo" /></SelectTrigger></FormControl><SelectContent>{vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.id} | {v.licensePlate}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                  <FormField name="patente" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Patente</FormLabel><Select onValueChange={handlePatenteChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Seleccione una patente" /></SelectTrigger></FormControl><SelectContent>{vehicles.map(v => <SelectItem key={v.licensePlate} value={v.licensePlate}>{v.licensePlate}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                  <FormField name="trabajador" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Trabajador</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Seleccione un trabajador" /></SelectTrigger></FormControl><SelectContent>{workers.map(w => <SelectItem key={w.id} value={w.id}>{w.name} | {w.id}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem> )} />
                  <FormField name="supervisor" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Supervisor</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="realizadoPor" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Realizado Por</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="fecha" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Fecha</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Detalles del Incidente</CardTitle></CardHeader>
               <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField name="tipoIncidente" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Tipo de Incidente</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="lugar" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Lugar</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="pasajerosLesionados" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Pasajeros Lesionados</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="gravedad" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Gravedad</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="parteCuerpo" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Parte del Cuerpo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="detalleParteCuerpo" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Detalle Parte del Cuerpo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                   <FormField name="descripcion" control={form.control} render={({ field }) => ( <FormItem className="md:col-span-2 lg:col-span-3"><FormLabel>Descripción</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl><FormMessage /></FormItem> )} />
              </CardContent>
            </Card>
            
             <Card>
              <CardHeader><CardTitle>Acciones y Consecuencias</CardTitle></CardHeader>
               <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField name="responsable" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Responsable</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="impacto" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Impacto</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                   <FormField name="accionInmediata" control={form.control} render={({ field }) => ( <FormItem className="md:col-span-2 lg:col-span-3"><FormLabel>Acción Inmediata</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="consecuencias" control={form.control} render={({ field }) => ( <FormItem className="md:col-span-2 lg:col-span-3"><FormLabel>Consecuencias</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem> )} />
              </CardContent>
            </Card>

             <Card>
              <CardHeader><CardTitle>Impacto Operacional</CardTitle></CardHeader>
               <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   <FormField name="tipoFalla" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Tipo Falla</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="dano" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Daño al Vehículo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="danoEquipo" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Daño a Equipo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="tiempoAtraso" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Tiempo Atraso</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="tiempoPerdido" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Tiempo Perdido</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField name="vehiculoReemplazo" control={form.control} render={({ field }) => ( <FormItem><FormLabel>Vehículo Reemplazo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Seleccione..." /></SelectTrigger></FormControl><SelectContent>{vehicles.map(v => <SelectItem key={v.id} value={`${v.id} | ${v.licensePlate}`}>{v.id} | {v.licensePlate}</SelectItem>)}<SelectItem value="No Aplica">No Aplica</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
              </CardContent>
            </Card>
            
            <Separator />
            
            <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={handlePrint}>
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimir Informe
                </Button>
              <Button type="submit"><Share2 className="mr-2" /> Enviar por WhatsApp</Button>
            </div>
          </form>
        </Form>

         <footer className="w-full py-4 text-center text-xs text-muted-foreground font-sans">
              IntegraBus | Sistema creado por MinaBus Todos los derechos reservados 2025@
          </footer>
      </div>
    </PageShell>
  );
}
