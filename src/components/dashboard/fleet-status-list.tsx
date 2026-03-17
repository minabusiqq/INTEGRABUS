'use client';
import { useMemo, useState } from 'react';
import type { Vehicle } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getVehicleDisplayName } from '@/lib/utils';
import { Badge } from '../ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';
import { VehicleProfileDialog } from '../vehicles/vehicle-profile-dialog';


const statusColorClasses: Record<string, string> = {
  Active: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'In Route': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  Maintenance: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  Retired: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300 dark:border-gray-700',
};

const englishStatusToSpanish: Record<string, string> = {
    'Active': 'Disponible',
    'In Route': 'En Ruta',
    'Maintenance': 'En Mantenimiento',
    'Retired': 'De Baja',
};


interface FleetStatusListProps {
    vehicles: Vehicle[];
}

export function FleetStatusList({ vehicles }: FleetStatusListProps) {
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

    const sortedVehicles = useMemo(() => {
        if (!vehicles) return [];
        // Se asegura que B105 esté en el orden de visualización del frontend
        const order = ['B101', 'B102', 'B103', 'B104', 'B105', 'M101', 'M102'];
        return [...vehicles].sort((a, b) => {
          const indexA = order.indexOf(a.busNumber);
          const indexB = order.indexOf(b.busNumber);
          if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB;
          }
          if (indexA !== -1) return -1;
          if (indexB !== -1) return 1;
          return a.busNumber.localeCompare(b.busNumber, undefined, { numeric: true });
        });
      }, [vehicles]);
      
  return (
    <Dialog open={!!selectedVehicle} onOpenChange={(open) => !open && setSelectedVehicle(null)}>
      <Card>
        <CardHeader>
          <CardTitle>Estado de la Flota</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehículo</TableHead>
                  <TableHead>Patente</TableHead>
                  <TableHead className="text-right">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedVehicles.map(vehicle => {
                  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;
                  return (
                    <DialogTrigger asChild key={vehicle.id}>
                      <TableRow 
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedVehicle(vehicle)}
                      >
                          <TableCell className="font-medium">
                              {getVehicleDisplayName(vehicle.busNumber)}
                          </TableCell>
                          <TableCell>{vehicle.licensePlate}</TableCell>
                          <TableCell className="text-right">
                          <Badge variant="outline" className={statusColorClasses[vehicle.status]}>
                              {displayStatus}
                          </Badge>
                          </TableCell>
                      </TableRow>
                    </DialogTrigger>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {selectedVehicle && (
        <DialogContent className="sm:max-w-3xl p-0 border-0 bg-transparent shadow-none" hideDefaultClose>
            <VehicleProfileDialog vehicle={selectedVehicle} />
        </DialogContent>
      )}
    </Dialog>
  );
}
