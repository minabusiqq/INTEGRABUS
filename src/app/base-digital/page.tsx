'use client';

import { PageShell } from '@/components/page-shell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Users, Truck, Wrench } from 'lucide-react';
import Link from 'next/link';

export default function BaseDigitalPage() {
  return (
    <PageShell
      pageTitle="Base Digital"
      description="Módulo profesional para la gestión centralizada de toda la documentación."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              <span>Conductores</span>
            </CardTitle>
            <CardDescription>
              Próximamente: Gestión documental completa para el personal de conducción.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* El enlace estará deshabilitado o apuntará a una página en construcción */}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-primary" />
              <span>Flota</span>
            </CardTitle>
            <CardDescription>
              Próximamente: Acceso y gestión de la documentación de cada vehículo.
            </CardDescription>
          </CardHeader>
           <CardContent>
            {/* Contenido futuro */}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-6 w-6 text-primary" />
              <span>Mantenimientos</span>
            </CardTitle>
            <CardDescription>
              Próximamente: Repositorio para órdenes de trabajo e informes de mantenimiento.
            </CardDescription>
          </CardHeader>
           <CardContent>
            {/* Contenido futuro */}
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
