'use client';
import { PageShell } from "@/components/page-shell";
import { ScheduleForm } from "@/components/schedules/schedule-form";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Driver, ServiceSchedule, Vehicle } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { SchedulesDashboard } from "@/components/schedules/schedules-dashboard";

export default function SchedulesPage() {
    const firestore = useFirestore();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(Date.now());

    const driversQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null, [firestore]);
    const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

    const vehiclesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null, [firestore]);
    const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

    const schedulesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'schedules'), orderBy('date', 'desc')) : null, [firestore, refreshKey]);
    const { data: schedules, isLoading: isLoadingSchedules } = useCollection<ServiceSchedule>(schedulesQuery);

    const handleScheduleAdded = () => {
        setIsFormOpen(false);
        setRefreshKey(Date.now()); // Trigger a refresh of the schedules list
    };
    
    const handleActionCompleted = () => {
      setRefreshKey(Date.now());
    }

    return (
        <div className="hide-on-print">
            <PageShell
                pageTitle="Programación de Servicios"
                description="Gestiona, filtra y visualiza todos los servicios agendados para la flota."
                action={
                     <ScheduleForm
                        open={isFormOpen}
                        onOpenChange={setIsFormOpen}
                        drivers={drivers || []}
                        vehicles={vehicles || []}
                        onScheduleAdded={handleScheduleAdded}
                        trigger={
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Agendar Nuevo Servicio
                            </Button>
                        }
                    />
                }
            >
                <SchedulesDashboard 
                    schedules={schedules || []}
                    drivers={drivers || []}
                    vehicles={vehicles || []}
                    isLoading={isLoadingSchedules || isLoadingDrivers || isLoadingVehicles}
                    onActionCompleted={handleActionCompleted}
                />
            </PageShell>
        </div>
    );
}
