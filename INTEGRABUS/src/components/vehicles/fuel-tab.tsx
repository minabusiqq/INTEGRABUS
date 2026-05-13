'use client';
import { useState, useMemo, useCallback } from 'react';
import type { Vehicle, FuelLog } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { AddCurrentFuelLogForm } from '@/components/fuel/add-current-fuel-log-form';
import { AddHistoricFuelLogForm } from '@/components/fuel/add-historic-fuel-log-form';
import { FuelHistoryTable } from '@/components/fuel/fuel-history-table';
import { useToast } from '@/hooks/use-toast';
import { deleteFuelLog } from '@/lib/fuel-actions';
import { MonthlyComparison } from '../fuel/monthly-comparison';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '../ui/calendar';
import { format, startOfDay, endOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { FuelMonthlyAverage } from '../fuel/fuel-monthly-average';
import { generatePrintableFuelReportHTML } from '../fuel/printable-fuel-report';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import type { DateRange } from 'react-day-picker';
import { useSettings } from '@/firebase/settings-provider';


interface FuelTabProps {
  vehicle: Vehicle;
}

export function FuelTab({ vehicle }: FuelTabProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { minabusLogoUrl } = useSettings();
  
  const [isCurrentFormOpen, setIsCurrentFormOpen] = useState(false);
  const [isHistoricFormOpen, setIsHistoricFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(Date.now());
  
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const fuelLogsQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, `vehicles/${vehicle.id}/fuelLogs`), orderBy('timestamp', 'desc')) : null,
    [firestore, vehicle.id, refreshKey]
  );
  
  const { data: allLogs, isLoading } = useCollection<FuelLog>(fuelLogsQuery);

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
    if (!vehicle || !filteredLogs) return;
    const htmlContent = generatePrintableFuelReportHTML({
      vehicle,
      fuelLogs: filteredLogs,
      dateRange,
      minabusLogoUrl: ""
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


  return (
    <div className="space-y-6">
       <Card>
            <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
                 <div>
                    <CardTitle>Controles de Combustible</CardTitle>
                    <CardDescription>Filtra por fecha y añade nuevos registros de carga.</CardDescription>
                </div>
                <div className="flex items-center gap-2 mt-4 sm:mt-0">
                    <Button variant="outline" onClick={handlePrint} disabled={!filteredLogs || filteredLogs.length === 0}>
                        <Download className="mr-2 h-4 w-4" /> Imprimir
                    </Button>
                    <AddCurrentFuelLogForm open={isCurrentFormOpen} onOpenChange={setIsCurrentFormOpen} vehicle={vehicle} onLogAdded={onLogAdded} trigger={ <Button variant="outline" size="sm"><PlusCircle className="mr-2 h-4 w-4" />Carga Actual</Button> } />
                    <AddHistoricFuelLogForm open={isHistoricFormOpen} onOpenChange={setIsHistoricFormOpen} vehicle={vehicle} onLogAdded={onLogAdded} trigger={ <Button variant="outline" size="sm"><PlusCircle className="mr-2 h-4 w-4" />Carga Histórica</Button> } />
                </div>
            </CardHeader>
            <CardContent>
                 <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                          "w-full md:w-[300px] justify-start text-left font-normal",
                          !dateRange?.from && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange?.from ? (
                          dateRange.to ? (
                            <>
                              {format(dateRange.from, "dd LLL, y", {locale: es})} -{" "}
                              {format(dateRange.to, "dd LLL, y", {locale: es})}
                            </>
                          ) : (
                            format(dateRange.from, "dd LLL, y", {locale: es})
                          )
                        ) : (
                          <span>Seleccione un rango de fechas</span>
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
            </CardContent>
        </Card>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
            <MonthlyComparison allLogs={allLogs || []} dateRange={dateRange} />
            <FuelHistoryTable fuelLogs={filteredLogs || []} onDelete={handleDeleteLog} />
        </>
      )}
    </div>
  );
}
