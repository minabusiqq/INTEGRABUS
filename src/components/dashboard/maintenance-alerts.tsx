'use client';
import React, { useMemo } from 'react';
import type { MaintenanceLog } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Wrench } from 'lucide-react';

interface MaintenanceAlertsProps {
  maintenance: MaintenanceLog[];
}

export function MaintenanceAlerts({ maintenance }: MaintenanceAlertsProps) {
    const pendingMaintenance = useMemo(() => (maintenance || []).filter(m => m.status === 'En Progreso'), [maintenance]);

    if (pendingMaintenance.length === 0) {
        return null;
    }

    return (
        <Card className="border-blue-500/50 bg-blue-500/5 w-full max-w-md">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                    <Wrench className="h-5 w-5" />
                    {pendingMaintenance.length} Mantenciones en Curso
                </CardTitle>
                <CardDescription>
                    Hay vehículos en taller actualmente.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-1 text-xs text-muted-foreground">
                    {pendingMaintenance.slice(0, 3).map(m => (
                        <p key={m.id}>Bus {m.vehicleBusNumber}: {m.maintenanceType}</p>
                    ))}
                    {pendingMaintenance.length > 3 && <p>...y {pendingMaintenance.length - 3} más</p>}
                </div>
            </CardContent>
        </Card>
    );
}
