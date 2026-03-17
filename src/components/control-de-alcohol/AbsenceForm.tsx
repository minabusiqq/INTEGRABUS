'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Loader, Calendar as CalendarIcon } from 'lucide-react';
import { addAbsence } from '@/lib/absences';
import { Timestamp } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import type { DateRange } from 'react-day-picker';
import { useEffect } from 'react';

const absenceSchema = z.object({
    dateRange: z.object({
        from: z.date({ required_error: "Fecha de inicio es requerida." }),
        to: z.date({ required_error: "Fecha de término es requerida." }),
    }),
    reason: z.string().min(5, "El motivo debe tener al menos 5 caracteres."),
});

type AbsenceFormValues = z.infer<typeof absenceSchema>;

// Self-contained StaffMember to avoid circular dependencies
interface StaffMember {
  name: string;
  rut: string;
}

interface AbsenceFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    staffMember: StaffMember | null;
    onAbsenceAdded: () => void;
}

export function AbsenceForm({ open, onOpenChange, staffMember, onAbsenceAdded }: AbsenceFormProps) {
    const firestore = useFirestore();
    const { toast } = useToast();

    const form = useForm<AbsenceFormValues>({
        resolver: zodResolver(absenceSchema),
    });

    useEffect(() => {
        if (!open) {
            form.reset();
        }
    }, [open, form]);

    const { isSubmitting } = form.formState;

    async function onSubmit(values: AbsenceFormValues) {
        if (!firestore || !staffMember) return;
        
        const { dateRange, reason } = values;

        if (!dateRange.from || !dateRange.to) {
            toast({ variant: 'destructive', title: 'Error', description: 'Debe seleccionar un rango de fechas válido.' });
            return;
        }

        try {
            await addAbsence(firestore, {
                staffRut: staffMember.rut,
                staffName: staffMember.name,
                startDate: Timestamp.fromDate(dateRange.from),
                endDate: Timestamp.fromDate(dateRange.to),
                reason: reason,
            });
            toast({ title: "Ausencia Justificada", description: `Se ha registrado la ausencia para ${staffMember.name}.` });
            onAbsenceAdded();
            onOpenChange(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar la ausencia.' });
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Justificar Ausencia</DialogTitle>
                    <DialogDescription>
                        Registra el período de ausencia para {staffMember?.name}. No recibirá alertas de incumplimiento durante estas fechas.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="dateRange"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Período de Ausencia</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="date"
                                                variant={"outline"}
                                                className={cn("justify-start text-left font-normal", !field.value?.from && "text-muted-foreground")}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value?.from ? (
                                                    field.value.to ? (
                                                        <>
                                                            {format(field.value.from, "LLL dd, y", { locale: es })} -{" "}
                                                            {format(field.value.to, "LLL dd, y", { locale: es })}
                                                        </>
                                                    ) : (format(field.value.from, "LLL dd, y", { locale: es }))
                                                ) : ( <span>Seleccionar rango</span> )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                initialFocus
                                                mode="range"
                                                defaultMonth={field.value?.from}
                                                selected={field.value as DateRange | undefined}
                                                onSelect={field.onChange}
                                                numberOfMonths={2}
                                                locale={es}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="reason"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Motivo</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Ej: Vacaciones, Licencia Médica, Viaje de trabajo..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                                Guardar Justificación
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
