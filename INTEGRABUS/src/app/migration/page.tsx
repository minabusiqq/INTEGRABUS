'use client';
import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ServerCrash, DatabaseZap } from 'lucide-react';
import Link from 'next/link';

export default function MigrationPage() {
  return (
    <PageShell
      pageTitle="Asistente de Migración de Datos"
      description="Optimiza tu base de datos convirtiendo archivos Base64 a URLs de almacenamiento."
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DatabaseZap className="h-6 w-6 text-primary" />
            Optimización de Archivos
          </CardTitle>
          <CardDescription>
            Este proceso escanea tus datos para optimizar el almacenamiento de archivos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert variant="destructive">
            <ServerCrash className="h-4 w-4" />
            <AlertTitle>Función Desactivada Temporalmente</AlertTitle>
            <AlertDescription>
              El asistente de migración automática está en mantenimiento debido a problemas de red intermitentes. 
              Mientras tanto, puedes gestionar los documentos manualmente desde la nueva sección "Expediente Digital".
            </AlertDescription>
          </Alert>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button disabled>
              <DatabaseZap className="mr-2 h-4 w-4" />
              Iniciar Migración (Desactivado)
            </Button>
             <Button asChild variant="outline">
                <Link href="/expediente-digital">
                    Ir a Expediente Digital
                </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
