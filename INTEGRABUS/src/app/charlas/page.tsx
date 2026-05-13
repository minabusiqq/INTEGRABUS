
'use client';

import { PageShell } from "@/components/page-shell";
import { CharlasDashboard } from "@/components/charlas/CharlasDashboard";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Talk, Driver } from "@/lib/types";

export default function CharlasPage() {
    const firestore = useFirestore();

    const talksQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'talks'), orderBy('date', 'desc')) : null, [firestore]);
    const { data: talks, isLoading: isLoadingTalks } = useCollection<Talk>(talksQuery);
    
    const driversQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'drivers')) : null, [firestore]);
    const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

    return (
        <PageShell
            pageTitle="Gestión de Charlas de Seguridad"
            description="Registra y consulta todas las charlas de seguridad impartidas."
        >
            <CharlasDashboard
                talks={talks || []}
                drivers={drivers || []}
                isLoading={isLoadingTalks || isLoadingDrivers}
            />
        </PageShell>
    );
}
