'use client';

import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Novedad } from "@/lib/types";
import { PlusCircle, AlertTriangle, DownloadCloud, Loader2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from 'react';
import { downloadAllNovedadesZip } from '@/lib/novedades';
import { useToast } from "@/hooks/use-toast";

const statusStyles: { [key: string]: string } = {
  alerta_roja: 'bg-red-100 text-red-800 border-red-300 animate-pulse',
  investigacion: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  plan_de_accion: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  alerta_amarilla: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  registro_de_falla: 'bg-orange-100 text-orange-800 border-orange-300',
  orden_de_trabajo: 'bg-blue-100 text-blue-800 border-blue-300',
  cerrado: 'bg-green-100 text-green-800 border-green-300',
};

const statusLabels: { [key: string]: string } = {
    alerta_roja: 'Alerta Roja',
    investigacion: 'Investigación',
    plan_de_accion: 'Plan de Acción',
    alerta_amarilla: 'Alerta Amarilla',
    registro_de_falla: 'Registro de Falla',
    orden_de_trabajo: 'Orden de Trabajo',
    cerrado: 'Cerrado',
};

export default function NovedadesPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isDownloading, setIsDownloading] = useState(false);

    const novedadesQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'novedades'), orderBy('incidentTimestamp', 'desc')) : null,
        [firestore]
    );

    const { data: novedades, isLoading } = useCollection<Novedad>(novedadesQuery);

    const handleDownloadAll = async () => {
        if (!firestore) return;
        setIsDownloading(true);
        try {
            await downloadAllNovedadesZip(firestore);
            toast({ title: "Descarga Exitosa" });
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Error", description: e.message });
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <PageShell
            pageTitle="Gestión de Novedades"
            description="Control de incidentes y fallas mecánicas de la flota."
            action={
                <div className="flex gap-2">
                    <Button 
                        onClick={handleDownloadAll} 
                        disabled={isDownloading || !novedades?.length}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black"
                    >
                        {isDownloading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <DownloadCloud className="h-4 w-4 mr-2" />}
                        DESCARGAR TODO (.ZIP)
                    </Button>
                    <Button asChild>
                        <Link href="/novedades/new">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Registrar Novedad
                        </Link>
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 px-4 sm:px-6 lg:px-8">
                {novedades?.map(novedad => (
                    <Link key={novedad.id} href={`/novedades/${novedad.id}`}>
                        <Card className="hover:shadow-md transition-shadow h-full border-l-4" style={{ borderColor: 'hsl(var(--primary))' }}>
                            <CardHeader className="p-4">
                                <div className="flex justify-between items-start gap-2">
                                    <CardTitle className="text-xs font-black uppercase">{novedad.type === 'incidente' ? 'INCIDENTE' : 'PANA'}</CardTitle>
                                    <Badge className={`${statusStyles[novedad.status]} text-[9px] font-black uppercase`}>{statusLabels[novedad.status] || novedad.status}</Badge>
                                </div>
                                <CardDescription className="text-xs line-clamp-2 mt-2 font-bold text-slate-900">{novedad.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="text-[10px] text-muted-foreground p-4 pt-0">
                                <p className="font-black uppercase text-primary">BUS: {novedad.vehicleBusNumber}</p>
                                <p>PATENTE: {novedad.vehicleLicensePlate}</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </PageShell>
    );
}
