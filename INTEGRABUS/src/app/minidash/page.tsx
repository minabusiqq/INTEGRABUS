'use client';
import { PageShell } from '@/components/page-shell';
import { MiniDashForm } from '@/components/minidash/minidash-form';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import type { MiniDashData } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

function LoadingSkeleton() {
    return (
        <PageShell
            pageTitle="Gestionar MiniDash"
            description="Cargando datos para los indicadores del panel principal..."
        >
            <div className='space-y-6'>
                <Skeleton className='h-32 w-full' />
                <Skeleton className='h-32 w-full' />
                <Skeleton className='h-32 w-full' />
            </div>
        </PageShell>
    )
}

export default function MiniDashPage() {
    const firestore = useFirestore();
    const minidashDocRef = useMemoFirebase(
        () => (firestore ? doc(firestore, 'minidash', 'main') : null),
        [firestore]
    );

    const { data: minidashData, isLoading } = useDoc<MiniDashData>(minidashDocRef);

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    return (
        <PageShell 
            pageTitle="Gestionar MiniDash"
            description="Actualiza los valores de los indicadores que se muestran en el panel principal."
        >
            <MiniDashForm data={minidashData} />
        </PageShell>
    )
}
