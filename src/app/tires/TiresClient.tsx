'use client';

import { PageShell } from '@/components/page-shell';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Vehicle } from '@/lib/types';
import { collection, query, orderBy } from 'firebase/firestore';
import { useState, useEffect, useRef, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { TireManagement, type TireManagementRef } from '@/components/tires/tire-management';
import { getVehicleDisplayName } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Loader, PlusCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function TiresClient() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const initialVehicleId = searchParams.get('vehicle');

  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null),
    [firestore]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);
    
  const sortedVehiclesList = useMemo(() => {
    if (!vehicles) return [];
    return [...vehicles].sort((a, b) => a.busNumber.localeCompare(b.busNumber, undefined, { numeric: true }));
  }, [vehicles]);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(initialVehicleId);
  const tireManagementRef = useRef<TireManagementRef>(null);

  useEffect(() => {
    if (initialVehicleId) {
        setSelectedVehicleId(initialVehicleId);
    } else if (sortedVehiclesList.length > 0 && !selectedVehicleId) {
        setSelectedVehicleId(sortedVehiclesList[0].id);
    }
  }, [sortedVehiclesList, initialVehicleId, selectedVehicleId]);

  const selectedVehicle = vehicles?.find((v) => v.id === selectedVehicleId) || null;
  const isSaving = tireManagementRef.current?.isSaving ?? false;

  return (
    <PageShell pageTitle="Gestión de Neumáticos" description="Control de profundidad y desgaste de la flota.">
        <div className="space-y-6 px-4 sm:px-6 lg:px-8">
            <Card>
                <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
                    <Select value={selectedVehicleId || ''} onValueChange={setSelectedVehicleId}>
                        <SelectTrigger className="w-full md:w-[300px]">
                            <SelectValue placeholder="Selecciona un vehículo" />
                        </SelectTrigger>
                        <SelectContent>
                            {sortedVehiclesList.map(v => (
                                <SelectItem key={v.id} value={v.id}>
                                    {getVehicleDisplayName(v)} - {v.licensePlate}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button onClick={() => tireManagementRef.current?.handleSaveMeasurements()} disabled={isSaving || !selectedVehicle}>
                        {isSaving && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                        <PlusCircle className="mr-2 h-4 w-4" /> Registrar Medición
                    </Button>
                </CardContent>
            </Card>
            {selectedVehicle ? (
                <TireManagement ref={tireManagementRef} key={selectedVehicle.id} vehicle={selectedVehicle} />
            ) : (
                isLoadingVehicles ? <Skeleton className="h-64 w-full" /> : <div className="p-8 text-center border-2 border-dashed rounded-lg">Selecciona un vehículo para comenzar.</div>
            )}
        </div>
    </PageShell>
  );
}