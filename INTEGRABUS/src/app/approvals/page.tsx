'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Checklist } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { approveChecklist, rejectChecklist, deleteChecklist } from '@/lib/checklist';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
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
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getVehicleDisplayName } from '@/lib/utils';

const statusColors: Record<Checklist['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200 animate-pulse',
  approved: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
};

export default function ApprovalsPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [rejectionReason, setRejectionReason] = useState('');
  
  const checklistsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'checklists'), orderBy('createdAt', 'desc')) : null),
    [firestore]
  );
  
  const { data: checklists, isLoading } = useCollection<Checklist>(checklistsQuery);


  const handleApprove = async (id: string) => {
    if (!firestore) return;
    try {
        await approveChecklist(firestore, id, "Felipe Acosta", "18.006.825-2");
        toast({ title: "Checklist Aprobado" });
    } catch(e) {
        toast({ variant: 'destructive', title: 'Error al aprobar' });
    }
  };

  const handleReject = async (id: string) => {
    if (!firestore || !rejectionReason) {
        toast({ variant: 'destructive', title: 'Error', description: 'El motivo de rechazo es obligatorio.' });
        return;
    };
    try {
        await rejectChecklist(firestore, id, rejectionReason);
        toast({ title: "Checklist Rechazado" });
        setRejectionReason('');
    } catch(e) {
        toast({ variant: 'destructive', title: 'Error al rechazar' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    try {
      await deleteChecklist(firestore, id);
      toast({ title: "Checklist Eliminado", description: "El checklist ha sido eliminado del sistema." });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error al eliminar', description: "No se pudo eliminar el checklist." });
    }
  };


  if (isLoading) {
    return (
      <PageShell pageTitle="Cargando Aprobaciones...">
        <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell pageTitle="Aprobación de Checklists" description="Revisa y gestiona los checklists pre-operacionales enviados por los conductores.">
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Conductor</TableHead>
              <TableHead>Vehículo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {checklists && checklists.length > 0 ? (
              checklists.map(checklist => (
                <TableRow key={checklist.id}>
                  <TableCell>
                    {checklist.createdAt?.toDate ? format(checklist.createdAt.toDate(), 'dd/MM/yyyy HH:mm', { locale: es }) : 'N/A'}
                  </TableCell>
                  <TableCell>{checklist.driverName}</TableCell>
                  <TableCell>{getVehicleDisplayName(checklist.vehicleBusNumber)}</TableCell>
                  <TableCell>
                    <Badge className={statusColors[checklist.status]}>{checklist.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" onClick={() => router.push(`/checklist/${checklist.id}`)}>
                        <Eye className="h-4 w-4" />
                    </Button>
                    {checklist.status === 'pending' && (
                        <>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className='text-green-600 hover:text-green-700'>
                                    <CheckCircle className="h-4 w-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>¿Confirmas la aprobación?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Esta acción aprobará el checklist para el conductor {checklist.driverName} y no se puede deshacer.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleApprove(checklist.id)}>Sí, Aprobar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                         <Dialog>
                            <DialogTrigger asChild>
                                 <Button variant="ghost" size="icon" className='text-red-600 hover:text-red-700'>
                                    <XCircle className="h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Rechazar Checklist</DialogTitle>
                                </DialogHeader>
                                <div className="py-4">
                                    <label htmlFor="reason">Motivo del Rechazo</label>
                                    <Input id="reason" value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="Ej: Faltan documentos" />
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="outline">Cancelar</Button>
                                    </DialogClose>
                                    <DialogClose asChild>
                                        <Button variant="destructive" onClick={() => handleReject(checklist.id)} disabled={!rejectionReason}>Rechazar</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                         </Dialog>
                        </>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Estás seguro de que quieres eliminar?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acción no se puede deshacer. El checklist de <strong>{checklist.driverName}</strong> para el vehículo <strong>{getVehicleDisplayName(checklist.vehicleBusNumber)}</strong> del <strong>{checklist.createdAt?.toDate ? format(checklist.createdAt.toDate(), 'dd/MM/yyyy') : ''}</strong> será eliminado permanentemente.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(checklist.id)}>Sí, Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No hay checklists pendientes o enviados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </PageShell>
  );
}