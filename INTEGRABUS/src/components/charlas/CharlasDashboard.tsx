
'use client';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Search, Trash2, Printer } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { Talk, Driver } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CharlasForm } from './CharlasForm';
import { deleteTalk } from '@/lib/talks';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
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
import { generatePrintableTalkReportHTML } from './PrintableTalkReport';
import { useSettings } from '@/firebase/settings-provider';

interface CharlasDashboardProps {
    talks: Talk[];
    drivers: Driver[];
    isLoading: boolean;
}

export function CharlasDashboard({ talks, drivers, isLoading }: CharlasDashboardProps) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const firestore = useFirestore();
    const { toast } = useToast();
    const { minabusLogoUrl } = useSettings();

    const filteredTalks = useMemo(() => {
        if (!searchTerm) return talks;
        return talks.filter(talk =>
            talk.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
            talk.presenter.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [talks, searchTerm]);
    
    const handleDelete = async (talkId: string) => {
        if (!firestore) return;
        try {
            await deleteTalk(firestore, talkId);
            toast({ title: 'Charla Eliminada', description: 'El registro ha sido eliminado.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar la charla.' });
        }
    };
    
    const handlePrint = (talk: Talk) => {
        const htmlContent = generatePrintableTalkReportHTML({ talk, minabusLogoUrl });
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(htmlContent);
          printWindow.document.close();
          setTimeout(() => {
            printWindow.print();
          }, 500);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
                    <div className="relative w-full md:w-auto md:flex-grow">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Buscar por tema o presentador..."
                            className="pl-8 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button onClick={() => setIsFormOpen(true)} className="w-full md:w-auto">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Registrar Nueva Charla
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Tema</TableHead>
                                    <TableHead>Realizada por</TableHead>
                                    <TableHead>Participantes</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    [...Array(3)].map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : filteredTalks.length > 0 ? (
                                    filteredTalks.map(talk => (
                                        <TableRow key={talk.id}>
                                            <TableCell>{format(talk.date.toDate(), 'dd/MM/yyyy')}</TableCell>
                                            <TableCell>{talk.topic}</TableCell>
                                            <TableCell>{talk.presenter}</TableCell>
                                            <TableCell>{talk.participants.length}</TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button variant="outline" size="sm" onClick={() => handlePrint(talk)}>
                                                    <Printer className="mr-2 h-4 w-4" />
                                                    Imprimir
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>¿Confirmas la eliminación?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Esta acción es permanente. Se eliminará el registro de la charla sobre "{talk.topic}".
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(talk.id)}>Sí, Eliminar</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">No se encontraron charlas.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <CharlasForm 
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
                drivers={drivers}
            />
        </div>
    );
}
