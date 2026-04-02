'use client';

/**
 * 🏠 DASHBOARD PRINCIPAL V5.0 - LIMPIEZA TOTAL
 * Se eliminan tarjetas de módulos obsoletos (Conductores, Novedades, Flash).
 * Forzado dinámico para sincronización Dev/Published.
 */

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from 'react';
import { useCollection, useMemoFirebase, useFirestore, useUser } from '@/firebase';
import { collection, query, getDocs, collectionGroup } from 'firebase/firestore';
import type { Vehicle, FuelLog } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { PageShell } from '@/components/page-shell';
import { MiniDashStats } from '@/components/minidash/minidash-stats';
import { NewChecklistAlerts } from '@/components/dashboard/new-checklist-alerts';
import { ExpiringDocumentsAlerts } from '@/components/dashboard/expiring-documents-alerts';
import { FuelDashboard } from '@/components/dashboard/fuel-dashboard';
import { FleetStatusList } from '@/components/dashboard/fleet-status-list';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const [aggregatedData, setAggregatedData] = useState<{ fuelLogs: FuelLog[] }>({ fuelLogs: [] });

  const vehiclesQuery = useMemoFirebase(
    () => (firestore && user ? collection(firestore, 'vehicles') : null), 
    [firestore, user]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  useEffect(() => {
    async function fetchAggregatedData() {
      if (!firestore || !user) return;
      try {
        const fuelLogSnapshots = await getDocs(query(collectionGroup(firestore, 'fuelLogs')));
        const allFuelLogs = fuelLogSnapshots.docs.map(doc => ({ id: String(doc.id), ...doc.data() } as FuelLog));
        setAggregatedData({ fuelLogs: allFuelLogs });
      } catch (error) {
        console.error("Aggregates error:", error);
      }
    }
    fetchAggregatedData();
  }, [firestore, user]);

  useEffect(() => {
      if (!isUserLoading && !user) {
          router.push('/login');
      }
  }, [isUserLoading, user, router]);

  if (isUserLoading || !user) {
    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
            <Skeleton className="h-32 w-full rounded-xl" />
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
            </div>
        </div>
    )
  }

  return (
    <PageShell 
        pageTitle={<>Panel de Control <span className="text-[#36a9e1]">Mina</span><span className="text-[#808285]">Bus</span></>} 
        description="Gestión Integral de Flotas y Seguridad Industrial"
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
        <MiniDashStats />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
          <NewChecklistAlerts />
          <ExpiringDocumentsAlerts vehicles={vehicles || []} isLoading={isLoadingVehicles} />
        </div>
        
        <div className="space-y-8 mt-12">
            <FleetStatusList vehicles={vehicles || []} />
            <FuelDashboard vehicles={vehicles || []} fuelLogs={aggregatedData.fuelLogs} />
        </div>
      </div>
    </PageShell>
  );
}
