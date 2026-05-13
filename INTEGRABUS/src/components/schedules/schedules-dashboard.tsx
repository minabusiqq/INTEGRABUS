'use client';
import { useState, useMemo, useEffect } from 'react';
import type { ServiceSchedule, Driver, Vehicle } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Skeleton } from '@/components/ui/skeleton';
import { format, isPast } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { ScheduleForm } from './schedule-form';
import { updateScheduleStatus, deleteSchedule } from '@/lib/schedules';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { getVehicleDisplayName } from '@/lib/utils';
import { FullScheduleCard } from './full-schedule-card';


interface SchedulesDashboardProps {
    schedules: ServiceSchedule[];
    drivers: Driver[];
    vehicles: Vehicle[];
    isLoading: boolean;
    onActionCompleted: () => void;
}

export function SchedulesDashboard({ schedules, drivers, vehicles, isLoading, onActionCompleted }: SchedulesDashboardProps) {
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
    const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
    const [clientFilter, setClientFilter] = useState<string>('all');
    const [driverFilter, setDriverFilter] = useState<string>('all');
    const [vehicleFilter, setVehicleFilter] = useState<string>('all');
    
    const [editingSchedule, setEditingSchedule] = useState<ServiceSchedule | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [scheduleToCancel, setScheduleToCancel] = useState<ServiceSchedule | null>(null);
    const [cancellationReason, setCancellationReason] = useState('');

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [scheduleToDelete, setScheduleToDelete] = useState<ServiceSchedule | null>(null);
    
    const [clientSchedules, setClientSchedules] = useState<Array<ServiceSchedule & { displayStatus: ServiceSchedule['status'] }>>([]);

    const driverMap = useMemo(() => new Map(drivers.map(d => [d.id, d.fullName])), [drivers]);
    const vehicleMap = useMemo(() => new Map(vehicles.map(v => [v.id, v])), [vehicles]);
    
    const baseFilteredSchedules = useMemo(() => {
        return schedules.filter(schedule => {
            if (clientFilter !== 'all' && schedule.client !== clientFilter) return false;
            if (driverFilter !== 'all' && schedule.driver1Id !== driverFilter && schedule.driver2Id !== driverFilter) return false;
            if (vehicleFilter !== 'all' && schedule.vehicleId !== vehicleFilter) return false;
            if (dateFrom) {
                const scheduleDate = new Date(schedule.date + 'T00:00:00');
                const from = dateFrom;
                const to = dateTo || from;
                const endOfDayTo = new Date(to);
                endOfDayTo.setHours(23, 59, 59, 999);
                if (scheduleDate < from || scheduleDate > endOfDayTo) return false;
            }
            return true;
        });
    }, [schedules, clientFilter, driverFilter, vehicleFilter, dateFrom, dateTo]);
    
    useEffect(() => {
        // This effect runs only on the client, after the initial render.
        const updatedSchedules = baseFilteredSchedules.map(schedule => {
            let displayStatus = schedule.status;
            // This time-sensitive logic is now safe.
            if (schedule.status === 'Programado' && isPast(new Date(`${schedule.date}T${schedule.serviceStartTime}`))) {
                displayStatus = 'Retrasado';
            }
            return { ...schedule, displayStatus };
        });
        setClientSchedules(updatedSchedules);
    }, [baseFilteredSchedules]); // This effect re-runs whenever the base-filtered list changes.


    const handleEdit = (schedule: ServiceSchedule) => {
        setEditingSchedule(schedule);
        setIsFormOpen(true);
    };
    
    const handleFormClose = (open: boolean) => {
        setIsFormOpen(open);
        if (!open) {
            setEditingSchedule(null);
        }
    }
    
    const handleStatusUpdate = async (id: string, status: ServiceSchedule['status']) => {
        if (!firestore) return;
        try {
            await updateScheduleStatus(firestore, id, status);
            toast({ title: "Estado Actualizado", description: `El servicio ha sido marcado como "${status}".` });
            onActionCompleted();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo actualizar el estado." });
        }
    }
    
    const openCancelDialog = (schedule: ServiceSchedule) => {
        setScheduleToCancel(schedule);
        setCancellationReason('');
        setCancelDialogOpen(true);
    };

    const handleConfirmCancellation = async () => {
        if (!firestore || !scheduleToCancel || !cancellationReason) {
             toast({ variant: "destructive", title: "Error", description: "El motivo de cancelación es obligatorio." });
            return;
        };
        try {
            await updateScheduleStatus(firestore, scheduleToCancel.id, 'Cancelado', cancellationReason);
            toast({ title: "Servicio Cancelado", description: "El servicio ha sido cancelado exitosamente." });
            onActionCompleted();
            setCancelDialogOpen(false);
            setScheduleToCancel(null);
        } catch (error) {
             toast({ variant: "destructive", title: "Error", description: "No se pudo cancelar el servicio." });
        }
    };

    const openDeleteDialog = (schedule: ServiceSchedule) => {
        setScheduleToDelete(schedule);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!firestore || !scheduleToDelete) return;
        try {
            await deleteSchedule(firestore, scheduleToDelete.id);
            toast({ title: "Servicio Eliminado", description: "El servicio ha sido eliminado permanentemente." });
            onActionCompleted();
            setDeleteDialogOpen(false);
            setScheduleToDelete(null);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar el servicio." });
        }
    };


    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="p-4 flex flex-col md:flex-row flex-wrap gap-4">
                    <div className='flex items-center gap-2'>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-[180px] justify-start text-left font-normal",
                                !dateFrom && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {dateFrom ? format(dateFrom, "dd LLL, y", { locale: es }) : <span>Desde</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus />
                          </PopoverContent>
                        </Popover>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-[180px] justify-start text-left font-normal",
                                !dateTo && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {dateTo ? format(dateTo, "dd LLL, y", { locale: es }) : <span>Hasta</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus />
                          </PopoverContent>
                        </Popover>
                        {(dateFrom || dateTo) && <Button variant="ghost" size="icon" onClick={() => { setDateFrom(undefined); setDateTo(undefined); }}><X className='h-4 w-4'/></Button>}
                    </div>
                    <Select value={clientFilter} onValueChange={setClientFilter}>
                        <SelectTrigger className='w-full md:w-[200px]'><SelectValue placeholder="Filtrar por cliente..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Clientes</SelectItem>
                            <SelectItem value="PYB">PYB</SelectItem>
                            <SelectItem value="TECK (SERVICIOS)">TECK (SERVICIOS)</SelectItem>
                            <SelectItem value="TECMACH">TECMACH</SelectItem>
                            <SelectItem value="BHP">BHP</SelectItem>
                            <SelectItem value="SERVICIO SPOT">SERVICIO SPOT</SelectItem>
                            <SelectItem value="RESITER">RESITER</SelectItem>
                            <SelectItem value="ZIUR">ZIUR</SelectItem>
                            <SelectItem value="COLLAHUASI">COLLAHUASI</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select value={driverFilter} onValueChange={setDriverFilter}>
                        <SelectTrigger className='w-full md:w-[200px]'><SelectValue placeholder="Filtrar por conductor..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Conductores</SelectItem>
                            {drivers.map(d => <SelectItem key={d.id} value={d.id}>{d.fullName}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
                        <SelectTrigger className='w-full md:w-[200px]'><SelectValue placeholder="Filtrar por vehículo..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Vehículos</SelectItem>
                            {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{getVehicleDisplayName(v)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                 {clientSchedules.length > 0 ? (
                    clientSchedules.map(schedule => (
                        <FullScheduleCard
                            key={schedule.id}
                            schedule={schedule}
                            driverMap={driverMap}
                            vehicleMap={vehicleMap}
                            onEdit={handleEdit}
                            onStatusUpdate={handleStatusUpdate}
                            onCancel={openCancelDialog}
                            onDelete={openDeleteDialog}
                        />
                    ))
                ) : (
                    <div className="lg:col-span-3 flex h-[200px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted">
                        <p className="text-muted-foreground">
                            No hay servicios programados para los filtros seleccionados.
                        </p>
                    </div>
                )}
            </div>
            
             <ScheduleForm
                open={isFormOpen}
                onOpenChange={handleFormClose}
                drivers={drivers}
                vehicles={vehicles}
                schedule={editingSchedule || undefined}
                onScheduleAdded={() => { setIsFormOpen(false); onActionCompleted(); }}
                trigger={<span />}
            />
            
            <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancelar Servicio</AlertDialogTitle>
                  <AlertDialogDescription>
                    Para cancelar el servicio, por favor, introduce un motivo. Esta acción no se puede deshacer.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="grid gap-4 py-4">
                  <Label htmlFor="cancellation-reason">Motivo de la Cancelación</Label>
                  <Textarea 
                    id="cancellation-reason" 
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="Ej: Conductor informa que no puede asistir..."
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cerrar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleConfirmCancellation} disabled={!cancellationReason}>Confirmar Cancelación</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de que quieres eliminar?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción es permanente y no se puede deshacer. El servicio programado será eliminado de la base de datos.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90">Sí, Eliminar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
