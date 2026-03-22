'use client';

import { PageShell } from '@/components/page-shell';
import { NovedadDetailClient } from '@/components/novedades/novedad-detail-client';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import type { Novedad } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { useParams, notFound } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function NovedadDetailPage() {
    const params = useParams();
    // REGLA CRITICA: Casting de ID a String para evitar indexOf error
    const id = String(Array.isArray(params.id) ? params.id[0] : params.id || "");
    const firestore = useFirestore();

    const novedadDocRef = useMemoFirebase(
        () => (firestore && id !== "" ? doc(firestore, 'novedades', id) : null),
        [firestore, id]
    );

    const { data: novedad, isLoading } = useDoc<Novedad>(novedadDocRef);

    if (isLoading) {
        return (
            <PageShell pageTitle="Cargando Novedad..." description="Por favor espera...">
                <div className="space-y-6">
                    <Skeleton className="h-48 w-full rounded-xl" />
                    <Skeleton className="h-64 w-full rounded-xl" />
                </div>
            </PageShell>
        );
    }
    
    if (!novedad) {
        return notFound();
    }
    
    // Construct a dynamic key that changes when status or document arrays change.
    const dynamicKey = `${novedad.status}-${novedad.investigationDocs?.length || 0}-${novedad.planDeAccionDocs?.length || 0}-${novedad.informeTallerDocUrl || ''}`;

    return (
        <PageShell
            pageTitle={`Detalle de Novedad #${id.substring(0,5)}`}
            description="Visualiza el estado, la información y el historial de este caso."
        >
             <NovedadDetailClient key={dynamicKey} novedad={novedad} />
        </PageShell>
    )
}
