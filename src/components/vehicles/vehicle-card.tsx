'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Vehicle } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getVehicleDisplayName } from '@/lib/utils';
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';

const statusColorClasses: Record<string, string> = {
  Active:
    'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'In Route':
    'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  Maintenance:
    'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  Retired:
    'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300 dark:border-gray-700',
};

const englishStatusToSpanish: Record<string, string> = {
    'Active': 'Disponible',
    'In Route': 'En Ruta',
    'Maintenance': 'En Mantenimiento',
    'Retired': 'De Baja',
};


export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const imageUrl = vehicle.photoUrl || PLACEHOLDER_VEHICLE_IMAGE;
  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-xl flex flex-col h-full group">
      <div className="relative">
        <img
          src={imageUrl}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-auto aspect-[4/3] object-cover transition-transform group-hover:scale-105"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = PLACEHOLDER_VEHICLE_IMAGE;
          }}
        />
        <Badge
          variant="outline"
          className={`absolute right-1 top-1 text-xs px-1.5 py-0.5 ${statusColorClasses[vehicle.status]}`}
        >
          {displayStatus}
        </Badge>
         <div className="absolute left-1 top-1 bg-black/50 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
            {vehicle.year}
        </div>
      </div>
      <CardContent className="p-3 flex flex-col flex-grow">
        <div className="flex-grow">
          <CardTitle className="text-sm font-bold truncate">{getVehicleDisplayName(vehicle)}</CardTitle>
          <CardDescription className="text-xs truncate">{vehicle.licensePlate} - {vehicle.make} {vehicle.model}</CardDescription>
        </div>
        <div className="mt-3">
            <Button asChild variant="outline" size="sm" className='w-full text-xs'>
                <Link href={`/fleet/${vehicle.id}`}>
                    Ver Detalles
                </Link>
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
