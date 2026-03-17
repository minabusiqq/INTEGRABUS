'use client';

import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Novedad } from "@/lib/types";
import { PlusCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";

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

function NovedadCard({ novedad }: { novedad: Novedad }) {
    const label = statusLabels[novedad.status] || novedad.status;
    const style = statusStyles[novedad.status] || 'bg-gray-100 text-gray-800 border-gray-300';
    
    const displayDate = novedad.incidentTimestamp?.toDate
      ? format(novedad.incidentTimestamp.toDate(), 'dd MMM, HH:mm', { locale: es })
      : 'Fecha inválida';

    return (
        <Link href={`/novedades/${novedad.id}`}>
            <Card className="hover:shadow-md transition-shadow h-full">
                <CardHeader className="p-4">
                    <div className="flex justify-between items-start">
                        <CardTitle className="text-sm font-bold">{novedad.type === 'incidente' ? `Incidente #${novedad.id.substring(0, 5)}` : `Falla #${novedad.id.substring(0, 5)}`}</CardTitle>
                        <Badge className={`${style} text-xs`}>{label}</Badge>
                    </div>
                    <CardDescription className="text-xs line-clamp-2">{novedad.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground p-4 pt-0">
                    <p>Vehículo: {novedad.vehicleBusNumber}</p>
                    <p>Fecha Evento: {displayDate}</p>
                </CardContent>
            </Card>
        </Link>
    )
}


export default function NovedadesPage() {
    const firestore = useFirestore();
    const novedadesQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'novedades'), orderBy('incidentTimestamp', 'desc')) : null,
        [firestore]
    );

    const { data: novedades, isLoading } = useCollection<Novedad>(novedadesQuery);

    return (
        <PageShell
            pageTitle="Gestión de Novedades"
            description="Centraliza y gestiona todos los incidentes y fallas mecánicas de la flota."
            action={
                <Button asChild>
                    <Link href="/novedades/new">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Registrar Novedad
                    </Link>
                </Button>
            }
        >
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
                </div>
            ) : novedades && novedades.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {novedades.map(novedad => (
                        <NovedadCard key={novedad.id} novedad={novedad} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed bg-muted py-12">
                    <div className="text-center">
                        <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">
                            No hay novedades registradas
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                        Comienza registrando un nuevo incidente o falla mecánica.
                        </p>
                    </div>
                </div>
            )}
        </PageShell>
    );
}
