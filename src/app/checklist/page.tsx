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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { addChecklist } from '@/lib/checklist';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';

// LISTA MAESTRA DE CONDUCTORES Y RUTS
const drivers = [
    { id: '12.395.920-5', fullName: 'LIDIA SUSANA ALMENDARES MERCADO', rut: '12.395.920-5' },
    { id: '10.290.262-9', fullName: 'ERNESTO SIMON GOMEZ MAMANI', rut: '10.290.262-9' },
    { id: '14.103.703-k', fullName: 'JAVIER ISAIAS FIGUEROA ZARATE', rut: '14.103.703-k' },
    { id: '12.436.101-k', fullName: 'JUAN ARNOLDO LECAROS GALVEZ', rut: '12.436.101-k' },
    { id: '9.927.173-6', fullName: 'LUIS SEGUNDO ARAYA FRITIS', rut: '9.927.173-6' },
    { id: '6.590.682-1', fullName: 'GUILLERMO RICARDO BRAVO GODOY', rut: '6.590.682-1' },
    { id: '6.088.942-2', fullName: 'MARIO OLGUIN MARTINEZ', rut: '6.088.942-2' },
    { id: '10.631.154-4', fullName: 'MARCELO ISMAEL OTAIZA VARAS', rut: '10.631.154-4' },
    { id: '7.488.223-4', fullName: 'CARLOS RODOLFO VALENZUELA SEURA', rut: '7.488.223-4' },
    { id: '11.821.831-0', fullName: 'JOHN ALEX ANGULO GONZALEZ', rut: '11.821.831-0' },
    { id: '19.036.666-9', fullName: 'MOLIE BELEN MADARIAGA MORENO', rut: '19.036.666-9' },
];

// LISTA MAESTRA DE VEHÍCULOS
const vehicles = [
    { id: 'VFKZ-32', busNumber: 'B101', licensePlate: 'VFKZ32' },
    { id: 'VFKZ-29', busNumber: 'B102', licensePlate: 'VFKZ29' },
    { id: 'VPHT-98', busNumber: 'B103', licensePlate: 'VPHT98' },
    { id: 'VPHV-27', busNumber: 'B104', licensePlate: 'VPHV27' },
    { id: 'TPBG-57', busNumber: 'B105', licensePlate: 'TPBG57' },
    { id: 'VCFJ74', busNumber: 'M101', licensePlate: 'VCFJ74' },
    { id: 'VCFJ73', busNumber: 'M102', licensePlate: 'VCFJ73' },
];

const checklistSchema = z.object({
  vehicleId: z.string({ required_error: 'Debe seleccionar un vehículo.' }),
  driverId: z.string({ required_error: 'Debe seleccionar un conductor.' }),
  contract: z.string({ required_error: 'Debe seleccionar un cliente.' }),
  startDate: z.string({ required_error: 'La fecha de inicio es requerida.' }),
  endDate: z.string({ required_error: 'La fecha de término es requerida.' }),
  fuelLevel: z.string({ required_error: 'Debe seleccionar el nivel de combustible.' }),
  adblueLevel: z.string({ required_error: 'Debe seleccionar el nivel de AdBlue.' }),
  baseAlcoholTest: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  baseAlcoholTestResult: z.enum(['POSITIVO', 'NEGATIVO']).optional(),
  busAlcoholTest: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  busAlcoholTestResult: z.enum(['POSITIVO', 'NEGATIVO']).optional(),
  circulationPermit: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  mandatoryInsurance: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  technicalRevision: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  routeCard: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  registration: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  lastMaintenanceDate: z.string({ required_error: 'La fecha es requerida.' }),
  mileage: z.string().min(1, 'El kilometraje es requerido.'),
  driverSeatbelt: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  passengerSeatbelts: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  passengerSeatbeltsObservation: z.string().optional(),
  tachograph: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  drowsinessDetector: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  alcoholmeter: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  anchoredSeats: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  fireExtinguisher: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  armrests: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  driverSeatCondition: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  frontLights: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  rearLights: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  reverseAlarm: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  reverseCamera: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  interiorLights: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  steering: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  windshieldWipers: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  brakes: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  tiresGoodCondition: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  tiresObservation: z.string().optional(),
  spareTire: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  windshield: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  doorsAndCabin: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  fitToDrive: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  medication: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  noAlcohol: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  knowsWhoToInform: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  rested8Hours: z.enum(['SI', 'NO'], { required_error: 'Este campo es requerido.' }),
  observations: z.string().optional(),
});

type ChecklistFormValues = z.infer<typeof checklistSchema>;

const YesNoRadioGroup = ({ field, label }: { field: any, label: string }) => (
  <FormItem className="space-y-3">
    <FormLabel className="text-xs font-bold uppercase">{label}</FormLabel>
    <FormControl>
      <RadioGroup
        onValueChange={field.onChange}
        defaultValue={field.value}
        className="flex space-x-4"
      >
        <FormItem className="flex items-center space-x-2">
          <FormControl><RadioGroupItem value="SI" /></FormControl>
          <FormLabel className="font-normal text-xs uppercase">Sí</FormLabel>
        </FormItem>
        <FormItem className="flex items-center space-x-2">
          <FormControl><RadioGroupItem value="NO" /></FormControl>
          <FormLabel className="font-normal text-xs uppercase">No</FormLabel>
        </FormItem>
      </RadioGroup>
    </FormControl>
    <FormMessage />
  </FormItem>
);

export default function ChecklistPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  
  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: {
      vehicleId: '',
      startDate: new Date().toISOString().split('T')[0],
      driverId: '',
      contract: '',
      fuelLevel: '',
      endDate: new Date().toISOString().split('T')[0],
      adblueLevel: '',
      baseAlcoholTestResult: 'NEGATIVO',
      busAlcoholTestResult: 'NEGATIVO',
      observations: '',
    },
  });

  const { isSubmitting } = form.formState;
  const baseAlcoholTestValue = form.watch('baseAlcoholTest');
  const busAlcoholTestValue = form.watch('busAlcoholTest');
  const tiresGoodConditionValue = form.watch('tiresGoodCondition');

  async function onSubmit(values: ChecklistFormValues) {
    if (!firestore) return;
    try {
      const driver = drivers.find(d => d.id === values.driverId);
      const vehicle = vehicles.find(v => v.id === values.vehicleId);

      if (!driver || !vehicle) {
        toast({ variant: 'destructive', title: 'Error de Datos' });
        return;
      }
      
      const checklistId = await addChecklist({
        db: firestore,
        checklistData: {
            ...values,
            driverName: driver.fullName,
            driverRut: driver.rut,
            vehicleBusNumber: vehicle.busNumber,
            vehicleLicensePlate: vehicle.licensePlate,
        }
      });

      toast({ title: 'Inspección enviada exitosamente.' });
      router.push(`/checklist/${checklistId}`);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al enviar.' });
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 p-4">
      <div className="w-full max-w-4xl mx-auto py-8">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-bold uppercase tracking-tight">
                <span className="text-[#36a9e1]">Integra</span><span className="text-[#808285]">bus</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-400 tracking-[0.3em] mt-2 uppercase">Formulario de Inspección Pre-Uso</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-t-4 border-t-primary">
              <CardHeader><CardTitle className="text-sm font-bold uppercase">Datos del Servicio</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <FormField
                  control={form.control}
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">Vehículo</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2"><SelectValue placeholder="BUSCAR VEHÍCULO..." /></SelectTrigger></FormControl>
                        <SelectContent>
                          {vehicles.map(v => (
                            <SelectItem key={v.id} value={v.id} className="font-bold uppercase text-xs">{v.busNumber} | {v.licensePlate}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="driverId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">Conductor</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2"><SelectValue placeholder="BUSCAR CONDUCTOR..." /></SelectTrigger></FormControl>
                        <SelectContent>
                          {drivers.map(d => (
                            <SelectItem key={d.id} value={d.id} className="font-bold uppercase text-xs">{d.fullName} | {d.rut}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="contract"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">Cliente</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 border-2"><SelectValue placeholder="SELECCIONAR..." /></SelectTrigger></FormControl>
                        <SelectContent>
                           <SelectItem value="PYB" className="font-bold text-xs">PYB</SelectItem>
                           <SelectItem value="TECK (SERVICIOS)" className="font-bold text-xs">TECK (SERVICIOS)</SelectItem>
                           <SelectItem value="SERVICIO SPOT" className="font-bold text-xs">SERVICIO SPOT</SelectItem>
                           <SelectItem value="TECMACH" className="font-bold text-xs">TECMACH</SelectItem>
                           <SelectItem value="BHP" className="font-bold text-xs">BHP</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-primary">
                <CardHeader><CardTitle className="text-sm font-bold uppercase">Estado de Seguridad y Salud</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border rounded-xl p-6 bg-slate-50/50">
                        <FormField control={form.control} name="baseAlcoholTest" render={({ field }) => (<YesNoRadioGroup field={field} label="¿Test de alcohol en BASE MINABUS?" />)} />
                        {baseAlcoholTestValue === 'SI' && (
                            <FormField control={form.control} name="baseAlcoholTestResult" render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] font-bold uppercase">Resultado</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger className="border-2"><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="POSITIVO">POSITIVO</SelectItem>
                                            <SelectItem value="NEGATIVO">NEGATIVO</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )} />
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        <FormField control={form.control} name="fitToDrive" render={({ field }) => (<YesNoRadioGroup field={field} label="¿Me encuentro apto para conducir?" />)} />
                        <FormField control={form.control} name="rested8Hours" render={({ field }) => (<YesNoRadioGroup field={field} label="¿He descansado mínimo 8 horas?" />)} />
                    </div>
                </CardContent>
            </Card>

            <Card className="border-t-4 border-t-primary">
              <CardHeader><CardTitle className="text-sm font-bold uppercase">Inspección del Vehículo</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="mileage" render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-[10px] font-bold uppercase">Kilometraje Actual</FormLabel>
                        <FormControl><Input type="number" className="h-12 border-2" {...field} /></FormControl>
                    </FormItem>
                 )} />
                 <FormField control={form.control} name="tiresGoodCondition" render={({ field }) => (<YesNoRadioGroup field={field} label="¿Neumáticos en buen estado?" />)} />
                 <FormField control={form.control} name="brakes" render={({ field }) => (<YesNoRadioGroup field={field} label="¿Frenos eficiente?" />)} />
                 <FormField control={form.control} name="frontLights" render={({ field }) => (<YesNoRadioGroup field={field} label="¿Luces delanteras operativas?" />)} />
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-primary">
                <CardHeader><CardTitle className="text-sm font-bold uppercase">Observaciones Generales</CardTitle></CardHeader>
                <CardContent>
                    <FormField control={form.control} name="observations" render={({ field }) => (
                        <FormItem>
                            <FormControl><Textarea className="min-h-[100px] border-2 uppercase text-xs" placeholder="DETALLE CUALQUIER NOVEDAD AQUÍ..." {...field} /></FormControl>
                        </FormItem>
                    )} />
                </CardContent>
            </Card>

            <div className="flex justify-center pb-10">
              <Button type="submit" disabled={isSubmitting} className="h-16 px-12 text-lg font-bold uppercase rounded-xl shadow-lg bg-primary">
                {isSubmitting ? <Loader className="animate-spin mr-2" /> : "Enviar Inspección"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
