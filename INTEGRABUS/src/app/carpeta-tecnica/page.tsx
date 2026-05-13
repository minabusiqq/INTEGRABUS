'use client';

import { PageShell } from "@/components/page-shell";
import { HardHat } from "lucide-react";

export default function CarpetaTecnicaPage() {
  return (
    <PageShell
      pageTitle="Carpeta Técnica"
      description="Este módulo se encuentra actualmente en construcción."
    >
      <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed bg-muted py-24">
        <div className="text-center">
          <HardHat className="mx-auto h-16 w-16 text-yellow-500" />
          <h3 className="mt-4 text-2xl font-semibold text-foreground">
            Módulo en Construcción
          </h3>
          <p className="mt-2 text-md text-muted-foreground">
            Aquí encontrarás toda la documentación técnica de la flota, organizada y accesible.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
