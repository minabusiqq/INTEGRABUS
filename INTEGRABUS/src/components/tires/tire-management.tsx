'use client';
import type { Vehicle } from '@/lib/types';
import { TireMeasurementCard, TireMeasurementCardRef } from './tire-measurement-card';
import { Button } from '../ui/button';
import { useRef, createRef, useState, useImperativeHandle, forwardRef, useMemo, useEffect } from 'react';
import { cn, getVehicleDisplayName } from '@/lib/utils';
import { useFirestore } from '@/firebase';
import { addTireMeasurement } from '@/lib/tires';
import { useToast } from '@/hooks/use-toast';
import { Loader, PlusCircle, Calendar as CalendarIcon } from 'lucide-react';
import { MeasurementHistory } from './measurement-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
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
                <span className="text-xs text-muted-foreground absolute top-1 left-1/2 -translate-x-1/2">Frontal</span>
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
            <p className="text-center text-xs text-muted-foreground mt-4">Esquema de Bus (6 Ruedas)</p>
        </div>
    );
}

function MinibusSchematic({ onTireClick }: { onTireClick: (id: string) => void }) {
    return (
        <div className="relative w-full max-w-[280px] rounded-lg border-2 border-dashed p-4">
            <div className="absolute left-1/2 top-0 h-full w-[calc(100%-60px)] -translate-x-1/2 rounded-md border border-muted-foreground"></div>
            <div className="absolute left-1/2 top-4 h-10 w-16 -translate-x-1/2 rounded-md border border-muted-foreground bg-background">
                <span className="text-xs text-muted-foreground absolute top-1 left-1/2 -translate-x-1/2">Frontal</span>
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
            <p className="text-center text-xs text-muted-foreground mt-4">Esquema de Minibus (4 Ruedas)</p>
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
  const [measurementKey, setMeasurementKey] = useState(Date.now());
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
        toast({ variant: 'destructive', title: 'Kilometraje Inválido', description: 'Por favor, ingresa un kilometraje válido para el vehículo.' });
        return;
    }
    if (!measuredAt) {
      toast({ variant: 'destructive', title: 'Fecha requerida', description: 'Por favor, selecciona una fecha y hora para la medición.' });
      return;
    }
    
    setIsSaving(true);
    const measurementPromises = [];

    for (const position of tirePositions) {
        const cardRef = tireCardRefs[position.id];
        const data = cardRef.current?.getData();

        if (data) {
            const fullMeasurementData = {
                ...data,
                vehicleId: vehicle.id,
                tirePositionId: position.id,
                tirePositionLabel: position.label,
                vehicleMileage: mileage,
                measuredAt: measuredAt,
            };
            measurementPromises.push(addTireMeasurement(firestore, fullMeasurementData));
        } else {
            toast({
                variant: 'destructive',
                title: 'Datos Incompletos',
                description: `Por favor, complete la marca para el neumático: ${position.label}`,
            });
            setIsSaving(false);
            return;
        }
    }

    try {
        await Promise.all(measurementPromises);
        toast({
            title: 'Mediciones Guardadas',
            description: `Se han guardado las mediciones para el ${getVehicleDisplayName(vehicle)}.`,
        });
        // Reset all cards and mileage
        setVehicleMileage('');
        setMeasuredAt(new Date());
        for (const position of tirePositions) {
            tireCardRefs[position.id].current?.reset();
        }
        setMeasurementKey(Date.now());

    } catch (error) {
        console.error('Error guardando mediciones:', error);
        toast({
            variant: 'destructive',
            title: 'Error al Guardar',
            description: 'No se pudieron guardar las mediciones. Inténtalo de nuevo.',
        });
    } finally {
        setIsSaving(false);
    }
  };

  useImperativeHandle(ref, () => ({
    handleSaveMeasurements,
    isSaving,
  }));
  

  return (
    <div className="space-y-8">
      <div className="grid w-full place-items-center overflow-x-auto py-4">
        {isMinibus ? <MinibusSchematic onTireClick={scrollToCard} /> : <BusSchematic onTireClick={scrollToCard} />}
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Datos de la Medición</CardTitle>
            <CardDescription>Ingresa el kilometraje y la fecha/hora de la medición. Estos valores se aplicarán a todos los neumáticos.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <Label htmlFor="vehicle-mileage">Kilometraje del Vehículo</Label>
                <Input
                    id="vehicle-mileage"
                    type="number"
                    placeholder="Ej: 150000"
                    value={vehicleMileage}
                    onChange={e => setVehicleMileage(e.target.value)}
                />
            </div>
            <div className="space-y-2">
                 <Label htmlFor="measurement-date">Fecha y Hora de Medición</Label>
                  <Popover>
                      <PopoverTrigger asChild>
                          <Button
                              variant={"outline"}
                              className={cn("w-full justify-start text-left font-normal", !measuredAt && "text-muted-foreground")}
                          >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {measuredAt ? format(measuredAt, "dd MMMM, yyyy HH:mm", { locale: es }) : <span>Selecciona una fecha</span>}
                          </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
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
