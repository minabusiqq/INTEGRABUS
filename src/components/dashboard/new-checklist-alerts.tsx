'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Checklist } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { CheckCircle, ClipboardCheck, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export function NewChecklistAlerts() {
    const firestore = useFirestore();
    const router = useRouter();

    const checklistsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'checklists'), where('status', '==', 'pending')) : null,
        [firestore]
    );

    const { data: pending } = useCollection<Checklist>(checklistsQuery);
    const count = pending?.length || 0;

    return (
        <Card 
            onClick={() => router.push('/approvals')}
            className={cn(
                "border shadow-sm transition-all cursor-pointer flex flex-col h-full min-h-[220px] overflow-hidden",
                count > 0 ? "border-amber-500 bg-amber-50/20" : "border-green-200 bg-green-50/10"
            )}
        >
            <CardHeader className="p-3 pb-2 border-b bg-muted/5">
                <CardTitle className={cn(
                    "flex items-center gap-2 text-[11px] font-black uppercase tracking-wider",
                    count > 0 ? "text-amber-700" : "text-green-700"
                )}>
                    <ClipboardCheck className="h-3.5 w-3.5" /> REVISIÓN CHECKLISTS
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col justify-center items-center flex-grow text-center">
                {count > 0 ? (
                    <>
                        <div className="text-7xl font-black text-amber-600 mb-1">{count}</div>
                        <p className="text-[11px] font-black text-amber-800 uppercase tracking-widest">Pendientes</p>
                    </>
                ) : (
                    <>
                        <CheckCircle className="h-14 w-14 text-green-500 mb-3 opacity-20" />
                        <p className="text-[11px] font-black text-green-700 uppercase tracking-widest">Todo al Día</p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
