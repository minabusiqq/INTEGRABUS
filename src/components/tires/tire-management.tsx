'use client';
import type { Vehicle } from '@/lib/types';
import { TireMeasurementCard, TireMeasurementCardRef } from './tire-measurement-card';
import { Button } from '@/components/ui/button';
import { useRef, createRef, useState, useImperativeHandle, forwardRef, useMemo, useEffect } from 'react';
import { cn, getVehicleDisplayName } from '@/lib/utils';
import { useFirestore } from '@/firebase';
import { addTireMeasurement } from '@/lib/tires';
import { useToast } from '@/hooks/use-toast';
import { Loader, PlusCircle, Calendar as CalendarIcon, Gauge, Activity } from 'lucide-react';
import { MeasurementHistory } from './measurement-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface TireManagementProps {
  vehicle: Vehicle;
}

const busTirePositions = [
  { id: 'front-left', label: 'Delantero Izquierdo' },
  { id: 'front-right', label: 'Delantero Derecho' },
  { id: 'rear-left-outer', label: 'Trasero Izq. Exterior' },
  { id: 'rear-left-inner', label: 'Trasero Izq. Interior' },
  { id: 'rear-right-inner', label: 'Trasero Der. Interior' },
  { id: 'rear-right-outer', label: 'Trasero Der. Exterior' },
] as const;

const minibusTirePositions = [
  { id: 'front-left', label: 'Delantero Izquierdo' },
  { id: 'front-right', label: 'Delantero Derecho' },
  { id: 'rear-left', label: 'Trasero Izquierdo' },
  { id: 'rear-right', label: 'Trasero Derecho' },
] as const;


function TireIcon({ onClick, className }: { onClick: () => void, className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn("h-16 w-8 rounded-md border-2 border-foreground bg-card hover:bg-accent transition-colors", className)}
      aria-label="Neumático"
    />
  );
}

function BusSchematic({ onTireClick }: { onTireClick: (id: string) => void }) {
    return (
        <div className="relative w-full max-w-xs rounded-lg border-2 border-dashed p-4">
            <div className="absolute left-1/2 top-0 h-full w-[calc(100%-80px)] -translate-x-1/2 rounded-md border border-muted-foreground"></div>
            <div className="absolute left-1/2 top-4 h-12 w-20 -translate-x-1/2 rounded-md border border-muted-foreground bg-background">
                <span className="text-xs text-muted-foreground absolute top-1 left-1/2 -translate-x-1/2 font-black uppercase">Frontal</span>
            </div>
            <div className="relative grid grid-cols-2 grid-rows-2 gap-y-16 pt-8 pb-4">
                <div className="relative row-start-1 -ml-4 flex justify-start">
                    <TireIcon onClick={() => onTireClick('front-left')} />
                </div>
                <div className="relative row-start-1 -mr-4 flex justify-end">
                    <TireIcon onClick={() => onTireClick('front-right')} />
                </div>
                <div className="relative row-start-2 -ml-4 flex justify-start gap-1">
                    <TireIcon onClick={() => onTireClick('rear-left-outer')} />
                    <TireIcon onClick={() => onTireClick('rear-left-inner')} />
                </div>
                <div className="relative row-start-2 -mr-4 flex justify-end gap-1">
                    <TireIcon onClick={() => onTireClick('rear-right-inner')} />
                    <TireIcon onClick={() => onTireClick('rear-right-outer')} />
                </div>
            </div>
            <p className="text-center text-[10px] font-bold text-muted-foreground mt-4 uppercase tracking-widest">Esquema Bus 6x2</p>
        </div>
    );
}

function MinibusSchematic({ onTireClick }: { onTireClick: (id: string) => void }) {
    return (
        <div className="relative w-full max-w-[280px] rounded-lg border-2 border-dashed p-4">
            <div className="absolute left-1/2 top-0 h-full w-[calc(100%-60px)] -translate-x-1/2 rounded-md border border-muted-foreground"></div>
            <div className="absolute left-1/2 top-4 h-10 w-16 -translate-x-1/2 rounded-md border border-muted-foreground bg-background">
                <span className="text-xs text-muted-foreground absolute top-1 left-1/2 -translate-x-1/2 font-black uppercase">Frontal</span>
            </div>
            <div className="relative grid grid-cols-2 grid-rows-2 gap-y-20 pt-8 pb-4">
                <div className="relative row-start-1 -ml-2.5 flex justify-start">
                    <TireIcon onClick={() => onTireClick('front-left')} />
                </div>
                <div className="relative row-start-1 -mr-2.5 flex justify-end">
                    <TireIcon onClick={() => onTireClick('front-right')} />
                </div>
                <div className="relative row-start-2 -ml-2.5 flex justify-start">
                    <TireIcon onClick={() => onTireClick('rear-left')} />
                </div>
                <div className="relative row-start-2 -mr-2.5 flex justify-end">
                    <TireIcon onClick={() => onTireClick('rear-right')} />
                </div>
            </div>
            <p className="text-center text-[10px] font-bold text-muted-foreground mt-4 uppercase tracking-widest">Esquema Minibus 4x2</p>
        </div>
    );
}

export interface TireManagementRef {
  handleSaveMeasurements: () => void;
  isSaving: boolean;
}

export const TireManagement = forwardRef<TireManagementRef, TireManagementProps>(({ vehicle }, ref) => {
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSaving, setIsSaving] = useState(false);
  const [measurementKey, setMeasurementKey] = useState(0);
  const [vehicleMileage, setVehicleMileage] = useState('');
  const [measuredAt, setMeasuredAt] = useState<Date | undefined>(undefined);

  useEffect(() => {
    setMeasuredAt(new Date());
  }, []);

  const isMinibus = vehicle.vehicleType === 'Minibus';
  const tirePositions = isMinibus ? minibusTirePositions : busTirePositions;
  
  const tireCardRefs = useMemo(
    () =>
      Array(tirePositions.length)
        .fill(0)
        .reduce((acc, _, index) => {
          const tireId = tirePositions[index].id;
          acc[tireId] = createRef<TireMeasurementCardRef>();
          return acc;
        }, {} as Record<string, React.RefObject<TireMeasurementCardRef>>),
    [tirePositions]
  );
  

  const scrollToCard = (tireId: string) => {
    cardRefs.current[tireId]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    cardRefs.current[tireId]?.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'transition-shadow', 'duration-300');
    setTimeout(() => {
        cardRefs.current[tireId]?.classList.remove('ring-2', 'ring-primary', 'ring-offset-2');
    }, 1500);
  };

  const handleSaveMeasurements = async () => {
    if (!firestore) {
        toast({ variant: 'destructive', title: 'Error', description: 'Firestore no está disponible.' });
        return;
    }
    const mileage = parseInt(vehicleMileage, 10);
    if (isNaN(mileage) || mileage <= 0) {
        toast({ variant: 'destructive', title: 'Datos incompletos', description: 'Por favor, ingresa el kilometraje actual del vehículo.' });
        return;
    }
    if (!measuredAt) {
      toast({ variant: 'destructive', title: 'Fecha requerida' });
      return;
    }
    
    setIsSaving(true);
    const sessionTime = measuredAt;
    const measurementPromises = [];

    for (const position of tirePositions) {
        const cardRef = tireCardRefs[position.id];
        const data = cardRef.current?.getData();

        if (data) {
            const fullMeasurementData = {
                ...data,
                vehicleId: vehicle.id,
                tirePositionId: position.id as any,
                tirePositionLabel: position.label,
                vehicleMileage: mileage,
                measuredAt: sessionTime,
            };
            measurementPromises.push(addTireMeasurement(firestore, fullMeasurementData));
        } else {
            toast({
                variant: 'destructive',
                title: 'Datos Faltantes',
                description: `Falta completar datos en: ${position.label}`,
            });
            setIsSaving(false);
            return;
        }
    }

    try {
        await Promise.all(measurementPromises);
        toast({
            title: 'Control grabado con éxito',
            description: `Se registraron las mediciones de ${tirePositions.length} ruedas.`,
        });
        
        // Reset local form
        setVehicleMileage('');
        setMeasuredAt(new Date());
        for (const position of tirePositions) {
            tireCardRefs[position.id].current?.reset();
        }
        setMeasurementKey(Date.now());

    } catch (error) {
        toast({ variant: 'destructive', title: 'Error al Guardar' });
    } finally {
        setIsSaving(false);
    }
  };

  useImperativeHandle(ref, () => ({
    handleSaveMeasurements,
    isSaving,
  }));
  

  return (
    <div className="space-y-8 pb-20">
      <div className="grid w-full place-items-center overflow-x-auto py-4">
        {isMinibus ? <MinibusSchematic onTireClick={scrollToCard} /> : <BusSchematic onTireClick={scrollToCard} />}
      </div>

      <Card className="bg-primary/5 border-primary/20 shadow-inner">
        <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
                <Activity className="h-6 w-6 text-primary" />
                Registrar Nueva Medición
            </CardTitle>
            <CardDescription>Los datos ingresados aquí se aplicarán a todas las ruedas de este bus simultáneamente.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <Label htmlFor="vehicle-mileage" className="font-black text-xs uppercase text-muted-foreground flex items-center gap-2">
                    <Gauge className="h-4 w-4" /> KILOMETRAJE ACTUAL DEL BUS
                </Label>
                <Input
                    id="vehicle-mileage"
                    type="number"
                    placeholder="Ej: 150000"
                    value={vehicleMileage}
                    onChange={e => setVehicleMileage(e.target.value)}
                    className="h-14 text-2xl font-black border-2 border-primary/30 focus:border-primary"
                />
            </div>
            <div className="space-y-2">
                 <Label htmlFor="measurement-date" className="font-black text-xs uppercase text-muted-foreground flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" /> FECHA Y HORA DEL CONTROL
                 </Label>
                  <Popover>
                      <PopoverTrigger asChild>
                          <Button
                              variant={"outline"}
                              className={cn("w-full h-14 justify-start text-left font-bold text-lg border-2", !measuredAt && "text-muted-foreground")}
                          >
                              <CalendarIcon className="mr-2 h-5 w-5 text-primary" />
                              {measuredAt ? format(measuredAt, "dd MMMM, yyyy HH:mm", { locale: es }) : <span>Seleccionar...</span>}
                          </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                              mode="single"
                              selected={measuredAt}
                              onSelect={(date) => setMeasuredAt(date || new Date())}
                              initialFocus
                          />
                          <div className="p-2 border-t border-border">
                              <Input
                                  type="time"
                                  value={measuredAt ? format(measuredAt, 'HH:mm') : ''}
                                  onChange={(e) => {
                                      const time = e.target.value.split(':');
                                      const hours = parseInt(time[0], 10);
                                      const minutes = parseInt(time[1], 10);
                                      const newDate = measuredAt ? new Date(measuredAt) : new Date();
                                      newDate.setHours(hours, minutes);
                                      setMeasuredAt(newDate);
                                  }}
                              />
                          </div>
                      </PopoverContent>
                  </Popover>
            </div>
        </CardContent>
      </Card>
      
      <MeasurementHistory vehicle={vehicle} key={measurementKey} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tirePositions.map((tire) => (
          <div
            key={tire.id}
            ref={(el) => {
              cardRefs.current[tire.id] = el;
            }}
          >
            <TireMeasurementCard
              ref={tireCardRefs[tire.id]}
              tireLabel={tire.label}
            />
          </div>
        ))}
      </div>
    </div>
  );
});

TireManagement.displayName = "TireManagement";
