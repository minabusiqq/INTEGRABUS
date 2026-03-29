'use client';

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from 'react';
import { useCollection, useMemoFirebase, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy, getDocs, collectionGroup } from 'firebase/firestore';
import type { Vehicle, AlcoholTest } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { PageShell } from '@/components/page-shell';
import { MiniDashStats } from '@/components/minidash/minidash-stats';
import { NewChecklistAlerts } from '@/components/dashboard/new-checklist-alerts';
import { ExpiringDocumentsAlerts } from '@/components/dashboard/expiring-documents-alerts';
import { FuelDashboard } from '@/components/dashboard/fuel-dashboard';
import { FleetStatusList } from '@/components/dashboard/fleet-status-list';
import { useRouter } from 'next/navigation';

/**
 * DASHBOARD PRINCIPAL - VERSIÓN LIMPIA Y ENFOCADA EN FLOTA
 * Se han eliminado las tarjetas de 'Expedientes Personal', 'Novedades' y 'Cumplimiento'
 * para evitar errores 404 y conflictos con los módulos purgados.
 */
export default function Dashboard() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const [aggregatedData, setAggregatedData] = useState<{ fuelLogs: any[] }>({ fuelLogs: [] });

  // Consulta de vehículos blindada por autenticación
  const vehiclesQuery = useMemoFirebase(
    () => (firestore && user ? collection(firestore, 'vehicles') : null), 
    [firestore, user]
  );
  const { data: vehicles, isLoading: isLoadingVehicles } = useCollection<Vehicle>(vehiclesQuery);

  useEffect(() => {
    async function fetchAggregatedData() {
      if (!firestore || !user) return;
      try {
        // Carga de datos agregados para el dashboard de combustible
        const fuelLogSnapshots = await getDocs(query(collectionGroup(firestore, 'fuelLogs')));
        const allFuelLogs = fuelLogSnapshots.docs.map(doc => ({ id: String(doc.id), ...doc.data() }));
        setAggregatedData({ fuelLogs: allFuelLogs });
      } catch (error) {
        console.error("Aggregates error:", error);
      }
    }
    fetchAggregatedData();
  }, [firestore, user]);

  // Redirección de seguridad si no hay sesión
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
        description="Gestión Integral de Flotas y Seguridad Industrial"
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
        {/* Indicadores clave superiores */}
        <MiniDashStats />
        
        {/* Alertas Operativas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 auto-rows-fr">
          <NewChecklistAlerts />
          <ExpiringDocumentsAlerts vehicles={vehicles || []} isLoading={isLoadingVehicles} />
        </div>
        
        {/* Listado de Flota y Rendimiento */}
        <div className="space-y-8 mt-12">
            <FleetStatusList vehicles={vehicles || []} />
            <FuelDashboard vehicles={vehicles || []} fuelLogs={aggregatedData.fuelLogs} />
        </div>
      </div>
    </PageShell>
  );
}
