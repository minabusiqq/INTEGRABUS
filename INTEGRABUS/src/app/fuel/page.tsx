'use client';
import { useState, useMemo, useCallback, useEffect } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, where, collectionGroup } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Fuel as FuelIcon, AlertTriangle, TrendingUp, Calendar as CalendarIcon, X } from 'lucide-react';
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
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subMonths, parse } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { useSettings } from '@/firebase/settings-provider';

const PerformanceCard = ({ logs }: { logs: FuelLog[] | null }) => {
    const stats = useMemo(() => {
        if (!logs || logs.length === 0) {
            return { avgKmPerLiter: 0, avgLitersPerKm: 0 };
        }

        // Filtra los logs para excluir valores atípicos (muy altos o muy bajos)
        const logsWithPerformance = logs.filter(log => log.kmPerLiter && log.kmPerLiter > 1 && log.kmPerLiter < 10);

        if (logsWithPerformance.length === 0) {
            return { avgKmPerLiter: 0, avgLitersPerKm: 0 };
        }

        const totalKm = logsWithPerformance.reduce((acc, log) => acc + (log.kilometersTraveled || 0), 0);
        const totalLiters = logsWithPerformance.reduce((acc, log) => acc + log.liters, 0);

        return {
            avgKmPerLiter: totalLiters > 0 ? totalKm / totalLiters : 0,
            avgLitersPerKm: totalKm > 0 ? totalLiters / totalKm : 0,
        };
    }, [logs]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Rendimiento Promedio General
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-4">
                    <p className="text-sm font-medium text-muted-foreground">Kilómetros por Litro</p>
                    <p className="text-2xl font-bold">{stats.avgKmPerLiter.toFixed(2)} <span className='text-sm text-muted-foreground'>km/L</span></p>
                </div>
                <div className="rounded-lg border p-4">
                    <p className="text-sm font-medium text-muted-foreground">Litros por Kilómetro</p>
                    <p className="text-2xl font-bold">{stats.avgLitersPerKm.toFixed(3)} <span className='text-sm text-muted-foreground'>L/km</span></p>
                </div>
            </CardContent>
        </Card>
    );
};

export default function FuelManagementPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const initialVehicleId = searchParams.get('vehicle');
  const { minabusLogoUrl } = useSettings();
  
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(initialVehicleId);
  const [isCurrentFormOpen, setIsCurrentFormOpen] = useState(false);
  const [isHistoricFormOpen, setIsHistoricFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(Date.now());
  
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  
  const vehiclesQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null,
    [firestore]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  useEffect(() => {
    if (initialVehicleId) {
        setSelectedVehicleId(initialVehicleId);
    }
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
  
  const availableMonths = useMemo(() => {
    if (!allLogs) return [];
    const months = new Set<string>();
    allLogs.forEach(log => {
        if (log.timestamp?.toDate) {
            months.add(format(log.timestamp.toDate(), 'yyyy-MM'));
        }
    });
    return Array.from(months).sort().reverse().map(monthStr => {
        const date = parse(monthStr, 'yyyy-MM', new Date());
        return {
            value: monthStr,
            label: format(date, 'MMMM yyyy', { locale: es }),
        };
    });
  }, [allLogs]);

  const handleMonthSelect = (monthValue: string) => {
    if (monthValue === 'all') {
        setDateRange(undefined);
    } else {
        const selectedMonthDate = parse(monthValue, 'yyyy-MM', new Date());
        setDateRange({
            from: startOfMonth(selectedMonthDate),
            to: endOfMonth(selectedMonthDate),
        });
    }
  };


  const onLogAdded = useCallback(() => {
    setIsCurrentFormOpen(false);
    setIsHistoricFormOpen(false);
    setRefreshKey(Date.now());
    setDateRange(undefined);
  }, []);

  const handleDeleteLog = async (logToDelete: FuelLog) => {
    if (!firestore) return;
    try {
      await deleteFuelLog(firestore, logToDelete);
      toast({
        title: 'Registro Eliminado',
        description: 'La carga de combustible ha sido eliminada y los cálculos han sido actualizados.',
      });
      setRefreshKey(Date.now());
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error al Eliminar',
        description: 'No se pudo eliminar el registro.',
      });
    }
  };
  
  const handlePrint = () => {
    const selectedVehicle = vehicles?.find(v => v.id === selectedVehicleId);
    if (!selectedVehicle || !filteredLogs) return;
    const htmlContent = generatePrintableFuelReportHTML({ vehicle: selectedVehicle, fuelLogs: filteredLogs, dateRange, minabusLogoUrl });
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
    <PageShell
        pageTitle="Gestión de Combustible"
        description="Selecciona un vehículo para ver, registrar y analizar sus cargas de combustible."
    >
        <div className="space-y-6">
            <Card>
                <CardContent className="p-4 flex flex-col md:flex-row flex-wrap items-center gap-4">
                    <div className='flex-1 min-w-[250px]'>
                         <Select onValueChange={setSelectedVehicleId} value={selectedVehicleId || ''} disabled={isLoadingVehicles}>
                            <SelectTrigger>
                                <SelectValue placeholder={isLoadingVehicles ? "Cargando vehículos..." : "Selecciona un vehículo"} />
                            </SelectTrigger>
                            <SelectContent>
                                {vehicles?.map(v => (
                                    <SelectItem key={v.id} value={v.id}>{getVehicleDisplayName(v)} ({v.licensePlate})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className='flex items-center gap-2'>
                        <Select onValueChange={handleMonthSelect} disabled={availableMonths.length === 0}>
                            <SelectTrigger className='w-full md:w-[200px]'>
                                <SelectValue placeholder="Filtrar por mes..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Mostrar todo el historial</SelectItem>
                                {availableMonths.map(month => (
                                    <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn("w-full md:w-auto min-w-[250px] justify-start text-left font-normal", !dateRange?.from && "text-muted-foreground")}
                                >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateRange?.from ? (
                                    dateRange.to ? (
                                    <>
                                        {format(dateRange.from, "dd LLL, y", { locale: es })} -{" "}
                                        {format(dateRange.to, "dd LLL, y", { locale: es })}
                                    </>
                                    ) : (
                                    format(dateRange.from, "dd LLL, y", { locale: es })
                                    )
                                ) : (
                                    <span>Filtrar por fecha</span>
                                )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={dateRange?.from}
                                selected={dateRange}
                                onSelect={setDateRange}
                                numberOfMonths={2}
                                locale={es}
                                />
                            </PopoverContent>
                        </Popover>
                        {dateRange && <Button variant="ghost" size="icon" onClick={() => setDateRange(undefined)}><X className='h-4 w-4'/></Button>}
                    </div>
                  
                  <div className='flex items-center gap-2'>
                    <AddCurrentFuelLogForm open={isCurrentFormOpen} onOpenChange={setIsCurrentFormOpen} vehicle={selectedVehicle} onLogAdded={onLogAdded} trigger={ <Button variant="outline" size="sm" disabled={!selectedVehicleId}><PlusCircle className="mr-2 h-4 w-4" />Carga Actual</Button> } />
                    <AddHistoricFuelLogForm open={isHistoricFormOpen} onOpenChange={setIsHistoricFormOpen} vehicle={selectedVehicle} onLogAdded={onLogAdded} trigger={ <Button variant="outline" size="sm" disabled={!selectedVehicleId}><PlusCircle className="mr-2 h-4 w-4" />Carga Histórica</Button> } />
                    <Button variant="outline" size="sm" onClick={handlePrint} disabled={!filteredLogs || filteredLogs.length === 0}>
                        <Download className="mr-2 h-4 w-4" /> Informe
                    </Button>
                  </div>
                </CardContent>
            </Card>

            {!selectedVehicleId && (
                <Card className='flex flex-col items-center justify-center py-20'>
                    <FuelIcon className="h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold">Selecciona un vehículo</h3>
                    <p className="text-muted-foreground">Elige un vehículo de la lista para comenzar a gestionar su combustible.</p>
                </Card>
            )}

            {isLoadingLogs && selectedVehicleId && (
                <div className="space-y-6">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-80 w-full" />
                    <Skeleton className="h-96 w-full" />
                </div>
            )}

            {selectedVehicleId && !isLoadingLogs && (
              <>
                {allLogs && allLogs.length === 0 ? (
                     <Card className='flex flex-col items-center justify-center py-20'>
                        <AlertTriangle className="h-16 w-16 text-amber-500 mb-4" />
                        <h3 className="text-xl font-semibold">Sin Registros de Combustible</h3>
                        <p className="text-muted-foreground">Este vehículo aún no tiene cargas de combustible. ¡Añade la primera!</p>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        <PerformanceCard logs={filteredLogs} />
                        <MonthlyComparison allLogs={allLogs || []} dateRange={dateRange} />
                        <FuelMonthlyAverage fuelLogs={allLogs || []} />
                        <FuelHistoryTable fuelLogs={filteredLogs || []} onDelete={handleDeleteLog} />
                    </div>
                )}
              </>
            )}

        </div>
    </PageShell>
  );
}
