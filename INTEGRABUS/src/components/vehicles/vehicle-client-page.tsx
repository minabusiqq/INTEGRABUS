'use client';

import type { Vehicle } from '@/lib/types';
import { Button } from '../ui/button';
import Link from 'next/link';
import { FileArchive, Edit, Trash2 } from 'lucide-react';
import { VehicleProfileDialog } from './vehicle-profile-dialog';


interface VehicleClientPageProps {
  vehicle: Vehicle;
  onDelete: () => void;
}

export function VehicleClientPage({ vehicle, onDelete }: VehicleClientPageProps) {

  return (
    <div className="space-y-6">
      <VehicleProfileDialog vehicle={vehicle} />
      
      <div className="flex items-center gap-4">
          <Button asChild>
            <Link href={`/archivo-maestro/vehiculos/${vehicle.id}`}>
              <FileArchive className="mr-2 h-4 w-4" />
              Gestionar Documentos
            </Link>
          </Button>
          <Button asChild variant="outline">
              <Link href={`/fleet/edit/${vehicle.id}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar Vehículo
              </Link>
          </Button>
      </div>
    </div>
  );
}
