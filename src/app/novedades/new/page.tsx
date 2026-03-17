'use client';

import { PageShell } from '@/components/page-shell';
import { NovedadForm } from '@/components/novedades/novedad-form';

export default function NewNovedadPage() {
    return (
        <PageShell
            pageTitle="Registrar Nueva Novedad"
            description="Selecciona el tipo de novedad e ingresa toda la información relevante."
        >
            <NovedadForm />
        </PageShell>
    )
}
