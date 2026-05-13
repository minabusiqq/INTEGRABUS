'use client';

import { PageShell } from '@/components/page-shell';
import { VehicleForm } from '@/components/vehicles/vehicle-form';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function NewVehiclePage() {
  const router = useRouter();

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

  return (
    <PageShell
      pageTitle="Agregar Nuevo Vehículo"
      description="Completa el formulario para agregar un nuevo vehículo a tu flota."
      secondaryAction={secondaryActions}
    >
      <VehicleForm />
    </PageShell>
  );
}
