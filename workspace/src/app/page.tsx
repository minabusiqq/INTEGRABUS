'use client';

import { useCollection, useMemoFirebase, useFirestore } from '@/firebase';
import { collection, query, orderBy, getDocs, collectionGroup } from 'firebase/firestore';
import type { Vehicle, Driver, ServiceSchedule, Checklist, UserProfile, FuelLog, TireMeasurement } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { PageShell } from '@/components/page-shell';
import { MiniDashStats } from '@/components/minidash/minidash-stats';
import { NewChecklistAlerts } from '@/components/dashboard/new-checklist-alerts';
import { ExpiringDocumentsAlerts } from '@/components/dashboard/expiring-documents-alerts';
import { ExpiringDriverDocumentsAlerts } from '@/components/dashboard/expiring-driver-documents-alerts';
import { BackupRestoreCard } from '@/components/dashboard/backup-restore';
import { FuelDashboard } from '@/components/dashboard/fuel-dashboard';
import { FleetStatusList } from '@/components/dashboard/fleet-status-list';
import { useEffect, useState } from 'react';


export default function Dashboard() {
  const firestore = useFirestore();

  const [aggregatedData, setAggregatedData] = useState<{
    fuelLogs: FuelLog[];
    tireMeasurements: TireMeasurement[];
  }>({ fuelLogs: [], tireMeasurements: [] });
  
  const [isLoadingAggregates, setIsLoadingAggregates] = useState(true);

  // Queries for root collections
  const vehiclesQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'vehicles') : null), [firestore]);
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  const driversQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'drivers') : null), [firestore]);
  const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);
  
  const schedulesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'schedules'), orderBy('date', 'desc')) : null, [firestore]);
  const { data: schedules, isLoading: isLoadingSchedules } = useCollection<ServiceSchedule>(schedulesQuery);

  const checklistsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'checklists'), orderBy('createdAt', 'desc')) : null, [firestore]);
  const { data: checklists, isLoading: isLoadingChecklists } = useCollection<Checklist>(checklistsQuery);
  
  const usersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'userProfiles') : null, [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersQuery);

  useEffect(() => {
    async function fetchAggregatedData() {
      if (!firestore || !vehicles || vehicles.length === 0) {
        if (!isLoadingVehicles) {
             setIsLoadingAggregates(false);
        }
        return;
      }

      setIsLoadingAggregates(true);
      
      try {
        const fuelLogsQuery = query(collectionGroup(firestore, 'fuelLogs'));
        const tireMeasurementsQuery = query(collectionGroup(firestore, 'tireMeasurements'));

        const [fuelLogSnapshots, tireMeasurementSnapshots] = await Promise.all([
            getDocs(fuelLogsQuery),
            getDocs(tireMeasurementsQuery)
        ]);

        const allFuelLogs = fuelLogSnapshots.docs.map(doc => ({ id: doc.id, ...doc.data() } as FuelLog));
        const allTireMeasurements = tireMeasurementSnapshots.docs.map(doc => ({ id: doc.id, ...doc.data() } as TireMeasurement));

        allFuelLogs.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());
        allTireMeasurements.sort((a,b) => b.measuredAt.seconds - a.measuredAt.seconds);
        
        setAggregatedData({
          fuelLogs: allFuelLogs,
          tireMeasurements: allTireMeasurements,
        });

      } catch (error) {
        console.error("Error fetching aggregated data:", error);
      } finally {
        setIsLoadingAggregates(false);
      }
    }

    fetchAggregatedData();
  }, [vehicles, firestore, isLoadingVehicles]);


  const isLoading = isLoadingVehicles || isLoadingDrivers || isLoadingSchedules || isLoadingChecklists || isLoadingUsers || isLoadingAggregates;

  if (isLoading) {
    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
             <Skeleton className="h-32 w-full" />
             <Skeleton className="h-48 w-full" />
             <Skeleton className="h-64 w-full" />
             <Skeleton className="h-80 w-full" />
        </div>
    )
  }

  const safeVehicles = vehicles || [];
  const safeDrivers = drivers || [];
  const safeSchedules = schedules || [];
  const safeChecklists = checklists || [];
  const safeUsers = users || [];
  
  const dashboardTitle = (
    <>
      Panel de control{' '}
      <span style={{color: '#36a9e1'}}>Mina</span>
      <span style={{color: '#808285'}}>Bus</span>
    </>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <PageShell
          pageTitle={dashboardTitle}
          description="Un resumen del estado y rendimiento de tu flota."
      >
        <div className="space-y-8">
          <Card>
            <CardContent className="p-4">
              <MiniDashStats />
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 justify-center">
            <NewChecklistAlerts />
            <ExpiringDocumentsAlerts vehicles={safeVehicles} isLoading={isLoadingVehicles} />
            <ExpiringDriverDocumentsAlerts drivers={safeDrivers} isLoading={isLoadingDrivers} />
          </div>
          
          <FleetStatusList vehicles={safeVehicles} />

          <FuelDashboard
            vehicles={safeVehicles}
            fuelLogs={aggregatedData.fuelLogs}
          />
          
          <BackupRestoreCard 
            drivers={safeDrivers}
            vehicles={safeVehicles}
            schedules={safeSchedules}
            checklists={safeChecklists}
            users={safeUsers}
            fuelLogs={aggregatedData.fuelLogs}
          />
        </div>
      </PageShell>
    </div>
  );
}
