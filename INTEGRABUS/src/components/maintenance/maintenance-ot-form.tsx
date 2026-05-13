
'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader, Printer } from 'lucide-react';
import type { Novedad } from '@/lib/types';
import { useEffect } from 'react';
import { generatePrintableOTHTML } from './printable-ot-report';
import { useSettings } from '@/firebase/settings-provider';

const otFormSchema = z.object({
  otNumber: z.string(),
  maintenanceType: z.enum(['Correctivo', 'Preventivo']),
  company: z.string().min(1, 'La empresa es requerida.'),
  mechanic: z.string().min(1, 'El mecánico es requerido.'),
  workDescription: z.string().min(10, 'La descripción del trabajo es requerida.'),
});

type OTFormValues = z.infer<typeof otFormSchema>;

interface MaintenanceOTFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  novedad: Novedad;
  onOTCreated: () => void;
}

export function MaintenanceOTForm({ open, onOpenChange, novedad, onOTCreated }: MaintenanceOTFormProps) {
    const { toast } = useToast();
    const { minabusLogoUrl } = useSettings();

    const form = useForm<OTFormValues>({
        resolver: zodResolver(otFormSchema),
        defaultValues: {
            otNumber: '',
            maintenanceType: 'Correctivo',
            company: 'Minabus',
            mechanic: '',
            workDescription: '',
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                otNumber: '', // Reset with static value
                maintenanceType: 'Correctivo',
                company: 'Minabus',
                mechanic: '',
                workDescription: novedad.description || '',
            });
            // Set dynamic value on client to prevent hydration error
            form.setValue('otNumber', `OT-${Date.now().toString().slice(-6)}`);
        }
    }, [open, novedad, form]);

    const { isSubmitting } = form.formState;

    const handlePrint = (values: OTFormValues) => {
        const htmlContent = generatePrintableOTHTML({
            otData: values,
            novedad: novedad,
            minabusLogoUrl
        });
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 500);
        }
    };
    
    function onSubmit() {
        onOTCreated();
        onOpenChange(false);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Crear Orden de Trabajo (OT)</DialogTitle>
                    <DialogDescription>
                        Completa los detalles para generar la orden de trabajo para la falla reportada.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[60vh] overflow-y-auto p-1 pr-4">
                        <FormField control={form.control} name="otNumber" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Número de OT</FormLabel>
                                <FormControl><Input {...field} readOnly /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="maintenanceType" render={({ field }) => (
                             <FormItem>
                                <FormLabel>Tipo de Mantenimiento</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="Correctivo">Correctivo</SelectItem>
                                        <SelectItem value="Preventivo">Preventivo</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="company" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Empresa/Taller</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="mechanic" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Mecánico Asignado</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="workDescription" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción del Trabajo a Realizar</FormLabel>
                                <FormControl><Textarea rows={4} {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </form>
                </Form>
                 <DialogFooter className="gap-2 sm:gap-0">
                    <Button type="button" variant="outline" onClick={() => handlePrint(form.getValues())}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimir OT
                    </Button>
                    <DialogClose asChild><Button type="button" variant="secondary">Cerrar</Button></DialogClose>
                    <Button type="button" onClick={form.handleSubmit(onSubmit)} disabled={isSubmitting}>
                         {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                        Confirmar y Avanzar Estado
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
