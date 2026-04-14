"use client";

import { useState, useMemo, useCallback, useEffect } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Fuel as FuelIcon, TrendingUp, Calendar as CalendarIcon, X } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { AddCurrentFuelLogForm } from '@/components/fuel/add-current-fuel-log-form';
import { AddHistoricFuelLogForm } from '@/components/fuel/add-historic-fuel-log-form';
import { FuelHistoryTable } from '@/components/fuel/fuel-history-table';
import { useToast } from '@/hooks/use-toast';
import { deleteFuelLog } from '@/lib/fuel-actions';
import { MonthlyComparison } from '@/components/fuel/monthly-comparison';
import { FuelMonthlyAverage } from '@/components/fuel/fuel-monthly-average';
import { generatePrintableFuelReportHTML } from '@/components/fuel/printable-fuel-report';
import { PageShell } from '@/components/page-shell';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getVehicleDisplayName } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { useSettings } from '@/firebase/settings-provider';

export default function FuelClient() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const initialVehicleId = searchParams.get('vehicle');
  const { minabusLogoUrl } = useSettings();
  
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(initialVehicleId);
  const [isCurrentFormOpen, setIsCurrentFormOpen] = useState(false);
  const [isHistoricFormOpen, setIsHistoricFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(Date.now());
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date } | undefined>(undefined);
  
  const vehiclesQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null,
    [firestore]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  useEffect(() => {
    if (initialVehicleId) setSelectedVehicleId(initialVehicleId);
  }, [initialVehicleId]);

  const fuelLogsQuery = useMemoFirebase(
    () => (firestore && selectedVehicleId) ? query(collection(firestore, `vehicles/${selectedVehicleId}/fuelLogs`), orderBy('timestamp', 'desc'), limit(400)) : null,
    [firestore, selectedVehicleId, refreshKey]
  );
  
  const { data: allLogs, isLoading: isLoadingLogs } = useCollection<FuelLog>(fuelLogsQuery);

  const filteredLogs = useMemo(() => {
    if (!allLogs) return [];
    if (!dateRange?.from) return allLogs;
    const from = startOfDay(dateRange.from);
    const to = dateRange.to ? endOfDay(dateRange.to) : endOfDay(dateRange.from);
    return allLogs.filter(log => {
      if (!log.timestamp?.toDate) return false;
      const logDate = log.timestamp.toDate();
      return logDate >= from && logDate <= to;
    });
  }, [allLogs, dateRange]);

  const onLogAdded = useCallback(() => {
    setIsCurrentFormOpen(false);
    setIsHistoricFormOpen(false);
    setRefreshKey(Date.now());
  }, []);

  const handleDeleteLog = async (logToDelete: FuelLog) => {
    if (!firestore) return;
    try {
      await deleteFuelLog(firestore, logToDelete.vehicleId, logToDelete.id);
      toast({ title: 'Registro Eliminado' });
      setRefreshKey(Date.now());
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error al Eliminar' });
    }
  };

  const handlePrint = () => {
    const selectedVehicle = vehicles?.find(v => v.id === selectedVehicleId);
    if (!selectedVehicle || !filteredLogs) return;
    const htmlContent = generatePrintableFuelReportHTML({ 
      vehicle: selectedVehicle, 
      fuelLogs: filteredLogs, 
      dateRange, 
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

  const selectedVehicle = vehicles?.find(v => v.id === selectedVehicleId) || null;

  return (
    <PageShell pageTitle="Gestión de Combustible" description="Control de cargas y rendimiento de flota.">
        <div className="space-y-6 px-4 sm:px-6 lg:px-8">
            <Card>
                <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
                    <Select onValueChange={setSelectedVehicleId} value={selectedVehicleId || ''}>
                        <SelectTrigger className="w-full md:w-[300px]">
                            <SelectValue placeholder="Selecciona un vehículo" />
                        </SelectTrigger>
                        <SelectContent>
                            {vehicles?.map(v => <SelectItem key={v.id} value={v.id}>{getVehicleDisplayName(v)} ({v.licensePlate})</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={!selectedVehicleId} onClick={() => setIsCurrentFormOpen(true)}><PlusCircle className="mr-2 h-4 w-4" />Carga Actual</Button>
                        <Button variant="outline" size="sm" disabled={!selectedVehicleId} onClick={() => setIsHistoricFormOpen(true)}><PlusCircle className="mr-2 h-4 w-4" />Carga Histórica</Button>
                        <Button variant="outline" size="sm" disabled={!filteredLogs.length} onClick={handlePrint}><Download className="mr-2 h-4 w-4" /> Exportar PDF</Button>
                    </div>
                </CardContent>
            </Card>
            {selectedVehicleId && (isLoadingLogs ? <Skeleton className="h-64 w-full" /> : (
                <div className="space-y-6">
                    <MonthlyComparison allLogs={allLogs || []} dateRange={dateRange} />
                    <FuelMonthlyAverage fuelLogs={allLogs || []} vehicle={selectedVehicle} />
                    <FuelHistoryTable fuelLogs={filteredLogs} vehicle={selectedVehicle} />
                </div>
            ))}
            <AddCurrentFuelLogForm open={isCurrentFormOpen} onOpenChange={setIsCurrentFormOpen} vehicle={selectedVehicle} onLogAdded={onLogAdded} trigger={<span />} />
            <AddHistoricFuelLogForm open={isHistoricFormOpen} onOpenChange={setIsHistoricFormOpen} vehicle={selectedVehicle} onLogAdded={onLogAdded} trigger={<span />} />
        </div>
    </PageShell>
  );
}
