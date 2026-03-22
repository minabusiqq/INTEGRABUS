'use client';

import type { Novedad, NovedadHistoryEntry } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '../ui/separator';
import { Clock, Trash2, Printer } from 'lucide-react';
import { NovedadActionPanel } from './NovedadActionPanel';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { deleteNovedad } from '@/lib/novedades';
import { useRouter } from 'next/navigation';
import { generatePrintableNovedadReportHTML } from './printable-novedad-report';
import { useSettings } from '@/firebase/settings-provider';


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

// Helper para Date robusto
const ensureDate = (val: any): Date => {
  if (!val) return new Date();
  if (val instanceof Date) return val;
  if (typeof val.toDate === 'function') return val.toDate();
  if (val.seconds !== undefined) return new Date(val.seconds * 1000);
  return new Date(val);
};

const NovedadHistory = ({ history, isLoading }: { history: NovedadHistoryEntry[] | null, isLoading: boolean }) => {
    const { user } = useUser();
    const userEmail = user?.email || 'Sistema';

    return (
        <Card>
            <CardHeader>
                <CardTitle>Historial del Caso</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-24" /> : (
                    <div className="max-h-96 overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead>Usuario</TableHead>
                                    <TableHead>Notas</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {history?.map(entry => {
                                    const entryDate = ensureDate(entry.timestamp);
                                    return (
                                        <TableRow key={entry.id}>
                                            <TableCell className="text-xs whitespace-nowrap">
                                                {format(entryDate, "dd/MM/yy HH:mm", { locale: es })}
                                            </TableCell>
                                            <TableCell><Badge variant="secondary" className="whitespace-nowrap">{statusLabels[entry.status] || entry.status}</Badge></TableCell>
                                            <TableCell className="text-xs">{userEmail}</TableCell>
                                            <TableCell className="text-xs">{entry.notes}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};


export function NovedadDetailClient({ novedad }: { novedad: Novedad }) {
    const isIncidente = novedad.type === 'incidente';
    const firestore = useFirestore();
    const { toast } = useToast();
    const router = useRouter();
    const { minabusLogoUrl } = useSettings();

    const historyQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, `novedades/${novedad.id}/history`), orderBy('timestamp', 'desc')) : null,
        [firestore, novedad.id]
    );

    const { data: history, isLoading: isLoadingHistory } = useCollection<NovedadHistoryEntry>(historyQuery);

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            await deleteNovedad(firestore, novedad.id);
            toast({ title: "Novedad Eliminada", description: "El caso ha sido eliminado permanentemente."});
            router.push('/novedades');
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar la novedad." });
        }
    };
    
    const handlePrint = () => {
        const htmlContent = generatePrintableNovedadReportHTML({ novedad, history: history || [], minabusLogoUrl });
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(htmlContent);
          printWindow.document.close();
          setTimeout(() => {
            printWindow.print();
          }, 500);
        }
    };

    const incidentDate = ensureDate(novedad.incidentTimestamp);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className='lg:col-span-2 space-y-6'>
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl">{isIncidente ? 'Incidente' : 'Falla Mecánica'}</CardTitle>
                                <CardDescription>
                                    Fecha del Evento: {format(incidentDate, "dd 'de' MMMM, yyyy HH:mm", { locale: es })}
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

                <NovedadHistory history={history} isLoading={isLoadingHistory} />
            </div>
            <div className='lg:col-span-1 space-y-4'>
                <NovedadActionPanel novedad={novedad} />
                <Card>
                    <CardHeader>
                        <CardTitle className='text-base'>Acciones del Reporte</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                        <Button variant="outline" onClick={handlePrint} className="w-full">
                            <Printer className="mr-2 h-4 w-4" />
                            Imprimir Informe
                        </Button>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="destructive" className='w-full'>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Eliminar Novedad
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Esta acción no se puede deshacer. Esto eliminará permanentemente la novedad y todo su historial.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 text-white">Sí, eliminar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
