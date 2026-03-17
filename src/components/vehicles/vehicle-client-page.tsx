'use client';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Vehicle } from '@/lib/types';
import { DetailsTab } from './details-tab';
import { FuelTab } from './fuel-tab';
import { Button } from '../ui/button';
import Link from 'next/link';
import { FileArchive, Edit, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


interface VehicleClientPageProps {
  vehicle: Vehicle;
  onDelete: () => void;
}

export function VehicleClientPage({ vehicle, onDelete }: VehicleClientPageProps) {

  return (
    <div className="space-y-6">
      <DetailsTab vehicle={vehicle} />
      
      <Card>
        <CardHeader>
          <CardTitle>Archivo Maestro</CardTitle>
          <CardDescription>
            Gestiona todos los documentos y archivos asociados a este vehículo desde su expediente digital centralizado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="lg">
            <Link href={`/archivo-maestro/vehiculos/${vehicle.id}`}>
              <FileArchive className="mr-2 h-5 w-5" />
              Acceder al Archivo Maestro del Vehículo
            </Link>
          </Button>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader>
            <CardTitle>Acciones</CardTitle>
            <CardDescription>
                Edita o elimina este vehículo del sistema. Estas acciones son permanentes.
            </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
            <Button asChild variant="outline">
                <Link href={`/fleet/edit/${vehicle.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar Vehículo
                </Link>
            </Button>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar Vehículo
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. Se eliminará permanentemente
                            el vehículo y todos sus datos asociados.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={onDelete}>Sí, eliminar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </CardContent>
       </Card>

    </div>
  );
}
