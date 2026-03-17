'use client';

import { Suspense } from 'react';
import { useParams, notFound } from 'next/navigation';
import { ChecklistStatusClient } from '@/components/checklist/checklist-status-client';
import { PublicPageShell } from '@/components/public-page-shell';
import { Skeleton } from '@/components/ui/skeleton';

export default function ChecklistStatusPage() {
    const params = useParams();
    // Ensure checklistId is a string, even if params.id is a string[]
    const checklistId = Array.isArray(params?.id) ? params.id[0] : params?.id;
    
    if (!checklistId) {
        // This will render the not-found.js file in the nearest parent segment
        notFound();
        return null;
    }

    return (
        <Suspense fallback={
            <PublicPageShell pageTitle="Cargando Checklist...">
                <Skeleton className="h-96 w-full" />
            </PublicPageShell>
        }>
            <ChecklistStatusClient checklistId={checklistId} />
        </Suspense>
    );
}
