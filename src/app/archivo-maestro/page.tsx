
'use client';

import { PageShell } from '@/components/page-shell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Truck } from 'lucide-react';
import Link from 'next/link';

export default function ArchivoMaestroPage() {
  return (
    <PageShell
      pageTitle="Archivo Maestro Digital"
      description="Gestión documental técnica y legal centralizada para la flota operativa."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 sm:px-6 lg:px-8">
        <Card className="hover:shadow-xl transition-shadow border-t-4 border-t-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-primary" />
              <span>Flota</span>
            </CardTitle>
            <CardDescription>
              Acceso a la documentación técnica, legal y registros de mantenimiento de cada vehículo.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Button className="w-full font-bold uppercase tracking-widest text-xs h-12" asChild>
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
