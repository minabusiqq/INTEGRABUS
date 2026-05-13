'use client';

import type { Novedad, NovedadHistoryEntry } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '../ui/separator';
import { Clock } from 'lucide-react';
import { NovedadActionPanel } from './NovedadActionPanel';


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


const NovedadHistory = ({ novedadId }: { novedadId: string }) => {
    const firestore = useFirestore();
    const historyQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, `novedades/${novedadId}/history`), orderBy('timestamp', 'desc')) : null,
        [firestore, novedadId]
    );

    const { data: history, isLoading } = useCollection<NovedadHistoryEntry>(historyQuery);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Historial del Caso</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-24" /> : (
                    <div className="space-y-4">
                        {history?.map(entry => (
                            <div key={entry.id} className="flex items-start gap-4">
                                <div className="flex-shrink-0 pt-1">
                                    <Clock className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div className="flex-1 border-l pl-4">
                                    <p className="font-semibold text-sm">
                                        {statusLabels[entry.status] || entry.status}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {format(entry.timestamp.toDate(), "dd MMM yyyy, HH:mm", { locale: es })} por {entry.user}
                                    </p>
                                    {entry.notes && <p className="text-sm mt-1 italic">"{entry.notes}"</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};


export function NovedadDetailClient({ novedad }: { novedad: Novedad }) {
    const isIncidente = novedad.type === 'incidente';
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className='lg:col-span-2 space-y-6'>
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl">{isIncidente ? 'Incidente' : 'Falla Mecánica'}</CardTitle>
                                <CardDescription>
                                    Reportado el {format(novedad.createdAt.toDate(), "dd 'de' MMMM, yyyy", { locale: es })}
                                </CardDescription>
                            </div>
                            <Badge className={statusStyles[novedad.status] || 'bg-gray-200'}>
                                {statusLabels[novedad.status] || novedad.status}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Separator />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <p><strong className="font-semibold">Vehículo:</strong> {novedad.vehicleBusNumber} ({novedad.vehicleLicensePlate})</p>
                            <p><strong className="font-semibold">Conductor:</strong> {novedad.driver1Name}</p>
                            {isIncidente && <p><strong className="font-semibold">Severidad:</strong> {(novedad as any).severity}</p>}
                        </div>
                        <p><strong className="font-semibold">Descripción:</strong> {novedad.description}</p>
                        {isIncidente && (novedad as any).planDeAccion && <p><strong className="font-semibold">Plan de Acción:</strong> {(novedad as any).planDeAccion}</p>}
                        {novedad.recommendations && <p><strong className="font-semibold">Recomendaciones:</strong> {novedad.recommendations}</p>}
                    </CardContent>
                </Card>

                <NovedadHistory novedadId={novedad.id} />
            </div>
            <div className='lg:col-span-1'>
                <NovedadActionPanel novedad={novedad} />
            </div>
        </div>
    );
}

    