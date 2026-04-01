'use client';

import { PageShell } from '@/components/page-shell';
import { DriverForm } from '@/components/drivers/driver-form';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function NewDriverPage() {
  const router = useRouter();

  return (
    <PageShell
      pageTitle="Nuevo Conductor"
      description="Ingresa los datos para dar de alta un nuevo operador en la flota."
      secondaryAction={
        <Button variant="outline" onClick={() => router.back()} className="font-bold">
          <ArrowLeft className="mr-2 h-4 w-4" /> VOLVER ATRÁS
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto px-4">
        <DriverForm />
      </div>
    </PageShell>
  );
}
