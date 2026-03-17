'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, notFound, useRouter } from 'next/navigation';
import type { Vehicle } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { VehicleDocumentUploader } from '@/components/vehicles/vehicle-document-uploader';
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';
import { getVehicleDisplayName } from '@/lib/utils';

const documentDefinitions = [
    { key: 'photoUrl', title: "Foto del Vehículo", description: "Sube la foto principal del vehículo.", storagePath: "profile", isMultiple: false },
    { key: 'technicalRevisionUrl', title: "Revisión Técnica", description: "Documento de revisión técnica.", storagePath: "documentos", isMultiple: false },
    { key: 'circulationPermitUrl', title: "Permiso de Circulación", description: "Permiso de circulación vigente.", storagePath: "documentos", isMultiple: false },
    { key: 'soapUrl', title: "Seguro Obligatorio (SOAP)", description: "Certificado de SOAP.", storagePath: "documentos", isMultiple: false },
    { key: 'ds80Url', title: "Decreto Supremo 80", description: "Certificado DS80 si aplica.", storagePath: "documentos", isMultiple: false },
    
    // Documentos que aceptan múltiples archivos
    { key: 'maintenanceUrls', title: "Mantenimientos", description: "Sube todas las órdenes de trabajo.", storagePath: "mantenimientos", isMultiple: true },
    { key: 'additionalInsuranceUrls', title: "Seguros Adicionales", description: "Pólizas y otros seguros.", storagePath: "seguros", isMultiple: true },
    { key: 'otherDocumentsUrls', title: "Otros Documentos", description: "Cualquier otro documento relevante.", storagePath: "otros", isMultiple: true },
] as const;

function LoadingSkeleton() {
  return (
    <PageShell pageTitle="Cargando Archivo Maestro...">
      <Skeleton className="h-24 w-full" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    </PageShell>
  );
}

export default function ArchivoMaestroVehiculoPage() {
  const params = useParams();
  const router = useRouter();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;
  const firestore = useFirestore();

  const vehicleDocRef = useMemoFirebase(
    () => (firestore && vehicleId ? doc(firestore, 'vehicles', vehicleId) : null),
    [firestore, vehicleId]
  );
  
  const { data: vehicle, isLoading } = useDoc<Vehicle>(vehicleDocRef);

  const secondaryActions = (
    <div className='flex items-center gap-2'>
        <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver Atrás
        </Button>
        <Button variant="outline" asChild>
            <Link href="/">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Volver al Panel
            </Link>
        </Button>
    </div>
  );
  
  if (isLoading || !vehicleId) {
    return <LoadingSkeleton />;
  }

  if (!vehicle) {
    notFound();
    return null;
  }
  
  const photoSrc = typeof vehicle.photoUrl === 'string' && vehicle.photoUrl.length > 0 ? vehicle.photoUrl : PLACEHOLDER_VEHICLE_IMAGE;

  return (
    <PageShell
      pageTitle={`Archivo Maestro: ${getVehicleDisplayName(vehicle)}`}
      description={`Gestiona todos los documentos asociados a la patente ${vehicle.licensePlate}.`}
      secondaryAction={secondaryActions}
    >
        <Card className="mb-6">
            <CardHeader className="flex flex-col sm:flex-row items-start gap-4">
                <div className="h-20 w-20 border rounded-lg flex-shrink-0">
                    <img src={photoSrc} alt={getVehicleDisplayName(vehicle)} className="h-full w-full object-cover rounded-lg" />
                </div>
                <div className="flex-1">
                    <CardTitle className="text-2xl">{getVehicleDisplayName(vehicle)}</CardTitle>
                    <CardDescription>Patente: {vehicle.licensePlate}</CardDescription>
                </div>
            </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {documentDefinitions.map(({ key, title, description, storagePath, isMultiple }) => (
                <VehicleDocumentUploader
                    key={key}
                    title={title}
                    description={description}
                    vehicle={vehicle}
                    documentType={key}
                    storagePath={storagePath}
                    isMultiple={isMultiple}
                />
            ))}
        </div>
    </PageShell>
  );
}
