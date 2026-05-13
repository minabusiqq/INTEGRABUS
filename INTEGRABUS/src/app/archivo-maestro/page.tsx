'use client';

import { PageShell } from '@/components/page-shell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Truck } from 'lucide-react';
import Link from 'next/link';

export default function ArchivoMaestroPage() {
  return (
    <PageShell
      pageTitle="Archivo Maestro"
      description="Gestión documental profesional y centralizada para la flota y el personal."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              <span>Conductores</span>
            </CardTitle>
            <CardDescription>
              Gestiona todos los documentos asociados a cada conductor de la flota.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" asChild>
                <Link href="/archivo-maestro/conductores">
                    Administrar Documentos de Conductores
                </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-primary" />
              <span>Flota</span>
            </CardTitle>
            <CardDescription>
              Accede a la documentación técnica y legal de cada vehículo.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Button className="w-full" asChild>
                <Link href="/archivo-maestro/vehiculos">
                    Administrar Documentos de Flota
                </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
