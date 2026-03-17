'use client';
import { PageShell } from "@/components/page-shell";
import { Wrench } from "lucide-react";

export default function MaintenancePage() {
  return (
    <PageShell
      pageTitle="Módulo de Mantenimiento"
      description="Este módulo se encuentra actualmente en construcción."
    >
      <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed bg-muted py-24">
        <div className="text-center">
          <Wrench className="mx-auto h-16 w-16 text-yellow-500" />
          <h3 className="mt-4 text-2xl font-semibold text-foreground">
            Módulo en Construcción
          </h3>
          <p className="mt-2 text-md text-muted-foreground">
            Aquí podrás visualizar y gestionar todas las órdenes de trabajo de la flota.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
