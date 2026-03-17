'use client';
import { PageShell } from "@/components/page-shell";
import { ScheduleForm } from "@/components/schedules/schedule-form";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Driver, ServiceSchedule, Vehicle } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { SchedulesDashboard } from "@/components/schedules/schedules-dashboard";

export default function SchedulesPage() {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(Date.now());

    // REGLA: Blindaje de consulta por Auth
    const driversQuery = useMemoFirebase(() => (firestore && user && !isUserLoading ? query(collection(firestore, 'drivers'), orderBy('fullName')) : null), [firestore, user, isUserLoading]);
    const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

    const vehiclesQuery = useMemoFirebase(() => (firestore && user && !isUserLoading ? query(collection(firestore, 'vehicles'), orderBy('busNumber')) : null), [firestore, user, isUserLoading]);
    const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

    const schedulesQuery = useMemoFirebase(() => (firestore && user && !isUserLoading ? query(collection(firestore, 'schedules'), orderBy('date', 'desc')) : null), [firestore, user, isUserLoading, refreshKey]);
    const { data: schedules, isLoading: isLoadingSchedules } = useCollection<ServiceSchedule>(schedulesQuery);

    if (isUserLoading || !user) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
    }

    const handleScheduleAdded = () => {
        setIsFormOpen(false);
        setRefreshKey(Date.now());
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
