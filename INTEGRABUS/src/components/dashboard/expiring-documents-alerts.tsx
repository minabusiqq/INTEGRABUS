'use client';
import type { Vehicle } from '@/lib/types';
import { useEffect, useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { differenceInDays, parseISO } from 'date-fns';
import { getVehicleDisplayName } from '@/lib/utils';
import { Badge } from '../ui/badge';

interface ExpiringDocumentsAlertsProps {
  vehicles: Vehicle[];
  isLoading: boolean;
}

interface Alert {
  vehicleId: string;
  vehicleName: string;
  licensePlate: string;
  documentType: string;
  daysRemaining: number;
}

const checkDate = (dateString: string | null | undefined): number | null => {
    if (!dateString) return null;
    try {
        const expirationDate = parseISO(dateString);
        if (isNaN(expirationDate.getTime())) return null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return differenceInDays(expirationDate, today);
    } catch {
        return null;
    }
};

export function ExpiringDocumentsAlerts({ vehicles, isLoading }: ExpiringDocumentsAlertsProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    if (!isLoading && vehicles) {
      const generatedAlerts: Alert[] = [];
      vehicles.forEach(v => {
        const revTecDays = checkDate(v.nextTechnicalRevisionDate);
        const insuranceDays = checkDate(v.nextInsuranceDate);
        const permitDays = checkDate(v.nextCirculationPermitDate);

        if (revTecDays !== null && revTecDays <= 60) {
          generatedAlerts.push({
            vehicleId: v.id,
            vehicleName: getVehicleDisplayName(v),
            licensePlate: v.licensePlate,
            documentType: 'Revisión Técnica',
            daysRemaining: revTecDays,
          });
        }
        if (insuranceDays !== null && insuranceDays <= 60) {
          generatedAlerts.push({
            vehicleId: v.id,
            vehicleName: getVehicleDisplayName(v),
            licensePlate: v.licensePlate,
            documentType: 'Seguro Obligatorio',
            daysRemaining: insuranceDays,
          });
        }
        if (permitDays !== null && permitDays <= 60) {
          generatedAlerts.push({
            vehicleId: v.id,
            vehicleName: getVehicleDisplayName(v),
            licensePlate: v.licensePlate,
            documentType: 'Permiso de Circulación',
            daysRemaining: permitDays,
          });
        }
      });
      generatedAlerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
      setAlerts(generatedAlerts);
    }
  }, [vehicles, isLoading]);

  if (isLoading) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded-full" />
            <Skeleton className="h-5 w-48" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
      <Card className="border-green-500/50 bg-green-500/5 w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-600">
            <ShieldCheck className="h-5 w-5" />
            Documentación de Flota al Día
          </CardTitle>
          <CardDescription>
            No hay documentos de vehículos próximos a vencer.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="border-amber-500/50 bg-amber-500/5 cursor-pointer hover:bg-amber-500/10 transition-colors w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-600">
              <ShieldAlert className="h-5 w-5" />
              {alerts.length} Documento(s) de Flota por Vencer
            </CardTitle>
            <CardDescription>
              Hay documentos de vehículos que requieren atención. Haz clic para ver detalles.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="font-semibold">Vencimiento más próximo:</p>
            <div className='flex items-center gap-2 text-muted-foreground'>
              <span>{alerts[0].vehicleName} - {alerts[0].documentType} (en {alerts[0].daysRemaining} días)</span>
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Alertas de Vencimiento de Documentos de Flota</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehículo</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead className="text-right">Vence en</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts.map((alert, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <Link href={`/fleet/${alert.vehicleId}`} className="text-primary hover:underline">
                      {alert.vehicleName} ({alert.licensePlate})
                    </Link>
                  </TableCell>
                  <TableCell>{alert.documentType}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={alert.daysRemaining < 15 ? 'destructive' : 'secondary'}>
                        {alert.daysRemaining < 0 ? `Vencido hace ${Math.abs(alert.daysRemaining)} días` : `${alert.daysRemaining} días`}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
