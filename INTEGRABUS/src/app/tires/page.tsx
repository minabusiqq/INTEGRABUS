'use client';

import { PageShell } from '@/components/page-shell';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Vehicle } from '@/lib/types';
import { collection, query } from 'firebase/firestore';
import { useState, useEffect, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { TireManagement, TireManagementRef } from '@/components/tires/tire-management';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { getVehicleDisplayName } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Loader, PlusCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

function TiresPageContent() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const initialVehicleId = searchParams.get('vehicle');

  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'vehicles')) : null),
    [firestore]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } =
    useCollection<Vehicle>(vehiclesQuery);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    initialVehicleId || null
  );
  
  const tireManagementRef = useRef<TireManagementRef>(null);

  useEffect(() => {
    if (initialVehicleId) {
        setSelectedVehicleId(initialVehicleId);
    } else if (vehicles && vehicles.length > 0 && !selectedVehicleId) {
        setSelectedVehicleId(vehicles[0].id);
    }
  }, [vehicles, selectedVehicleId, initialVehicleId]);

  const selectedVehicle =
    vehicles?.find((v) => v.id === selectedVehicleId) || null;

  const handleVehicleChange = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
  };
  
  const isSaving = tireManagementRef.current?.isSaving ?? false;

  const pageAction = (
    <div className='flex items-center gap-4'>
        <Select
            value={selectedVehicleId || ''}
            onValueChange={handleVehicleChange}
            disabled={!vehicles || vehicles.length === 0}
        >
            <SelectTrigger className="w-[300px]">
                <SelectValue placeholder="Selecciona un Vehículo" />
            </SelectTrigger>
            <SelectContent>
            {!vehicles || vehicles.length === 0 ? (
                <SelectItem value="no-vehicles" disabled>No se encontraron vehículos</SelectItem>
            ) : (
                vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                    {getVehicleDisplayName(vehicle)} - {vehicle.licensePlate}
                    </SelectItem>
                ))
            )}
            </SelectContent>
        </Select>
        <Button onClick={() => tireManagementRef.current?.handleSaveMeasurements()} disabled={isSaving || !selectedVehicle}>
            {isSaving && <Loader className="mr-2 h-4 w-4 animate-spin" />}
            <PlusCircle className="mr-2 h-4 w-4" />
            Registrar Nueva Medición
        </Button>
    </div>
  )

  if (isLoadingVehicles) {
    return (
      <PageShell
        pageTitle="Gestión de Neumáticos"
        description="Mide y registra la profundidad y condición de los neumáticos de toda tu flota."
        action={<Skeleton className="h-10 w-64" />}
      >
        <div className="space-y-6">
          <Skeleton className="h-[500px] w-full rounded-lg" />
        </div>
      </PageShell>
    );
  }

  return (
    <>
      <div className="hide-on-print">
        <PageShell
          pageTitle="Gestión de Neumáticos"
          description="Mide y registra la profundidad y condición de los neumáticos de toda tu flota."
          action={pageAction}
        >
          <div className="space-y-6">
            {selectedVehicle ? (
              <TireManagement ref={tireManagementRef} key={selectedVehicle.id} vehicle={selectedVehicle} />
            ) : (
               <div className="flex h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted">
                <p className="text-muted-foreground">
                  {vehicles && vehicles.length > 0 ? 'Selecciona un vehículo para empezar la gestión de neumáticos.' : 'Agrega un vehículo a tu flota para empezar a gestionar neumáticos.'}
                </p>
              </div>
            )}
          </div>
        </PageShell>
      </div>
    </>
  );
}

export default function TiresPage() {
  return (
    <ProtectedRoute>
      <TiresPageContent />
    </ProtectedRoute>
  )
}