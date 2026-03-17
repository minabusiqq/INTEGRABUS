'use client';

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from 'react';
import { useCollection, useMemoFirebase, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy, getDocs, collectionGroup } from 'firebase/firestore';
import type { Vehicle, Driver, ServiceSchedule, AlcoholTest, Novedad, Talk } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { PageShell } from '@/components/page-shell';
import { MiniDashStats } from '@/components/minidash/minidash-stats';
import { NewChecklistAlerts } from '@/components/dashboard/new-checklist-alerts';
import { ExpiringDocumentsAlerts } from '@/components/dashboard/expiring-documents-alerts';
import { ExpiringDriverDocumentsAlerts } from '@/components/dashboard/expiring-driver-documents-alerts';
import { FuelDashboard } from '@/components/dashboard/fuel-dashboard';
import { FleetStatusList } from '@/components/dashboard/fleet-status-list';
import { TalksDashboard } from '@/components/dashboard/talks-dashboard';
import { NovedadAlerts } from '@/components/dashboard/novedad-alerts';
import { DriverComplianceAlert } from '@/components/dashboard/DriverComplianceAlert';
import { BirthdayAlerts } from '@/components/dashboard/birthday-alerts';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const [aggregatedData, setAggregatedData] = useState<{ fuelLogs: any[] }>({ fuelLogs: [] });

  const vehiclesQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'vehicles') : null), 
    [firestore]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  const driversQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'drivers') : null), 
    [firestore]
  );
  const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);
  
  const talksQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'talks'), orderBy('date', 'desc')) : null), 
    [firestore]
  );
  const { data: talks } = useCollection<Talk>(talksQuery);

  const novedadesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'novedades'), orderBy('createdAt', 'desc')) : null), 
    [firestore]
  );
  const { data: novedades } = useCollection<Novedad>(novedadesQuery);
  
  const alcoholTestsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'alcoholTests'), orderBy('timestamp', 'desc')) : null), 
    [firestore]
  );
  const { data: records } = useCollection<AlcoholTest>(alcoholTestsQuery);
  
  const schedulesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'schedules'), orderBy('date', 'desc')) : null), 
    [firestore]
  );
  const { data: schedules } = useCollection<ServiceSchedule>(schedulesQuery);

  useEffect(() => {
    async function fetchAggregatedData() {
      if (!firestore) return;
      try {
        const fuelLogSnapshots = await getDocs(query(collectionGroup(firestore, 'fuelLogs')));
        const allFuelLogs = fuelLogSnapshots.docs.map(doc => ({ id: String(doc.id), ...doc.data() }));
        setAggregatedData({ fuelLogs: allFuelLogs });
      } catch (error) {
        console.error("Aggregates error:", error);
      }
    }
    fetchAggregatedData();
  }, [firestore]);

  useEffect(() => {
      if (!isUserLoading && !user) {
          router.push('/login');
      }
  }, [isUserLoading, user, router]);

  if (isUserLoading || !user) {
    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
            <Skeleton className="h-32 w-full" />
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
            </div>
        </div>
    )
  }

  return (
    <PageShell 
        pageTitle={<>Panel de Control <span className="text-[#36a9e1]">Mina</span><span className="text-[#808285]">Bus</span></>} 
        description="Centro de Operaciones y Control de Seguridad Industrial"
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
        <MiniDashStats />
        
        {/* GRID 3X2 SOLDADO - LAS 6 CARDS INAMOVIBLES */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
          <BirthdayAlerts drivers={drivers || []} />
          <NewChecklistAlerts />
          <NovedadAlerts novedades={novedades || []} />
          <DriverComplianceAlert schedules={schedules || []} records={records || []} drivers={drivers || []} />
          <ExpiringDocumentsAlerts vehicles={vehicles || []} isLoading={isLoadingVehicles} />
          <ExpiringDriverDocumentsAlerts drivers={drivers || []} isLoading={isLoadingDrivers} />
        </div>
        
        <div className="space-y-8 mt-12">
            <TalksDashboard talks={talks || []} />
            <FleetStatusList vehicles={vehicles || []} />
            <FuelDashboard vehicles={vehicles || []} fuelLogs={aggregatedData.fuelLogs} />
        </div>
      </div>
    </PageShell>
  );
}