'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import type { FuelLog } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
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

interface FuelHistoryTableProps {
  fuelLogs: FuelLog[];
  onDelete: (log: FuelLog) => void;
}

export function FuelHistoryTable({ fuelLogs, onDelete }: FuelHistoryTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Cargas</CardTitle>
        <CardDescription>
          Muestra las últimas 400 cargas de combustible registradas para el vehículo seleccionado en el rango de fechas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Kilometraje</TableHead>
                <TableHead className="text-right">Litros</TableHead>
                <TableHead className="text-right">km/L</TableHead>
                <TableHead className="text-right">L/100km</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fuelLogs.length > 0 ? (
                fuelLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium whitespace-nowrap">
                      {log.timestamp ? format(log.timestamp.toDate(), 'dd/MM/yyyy HH:mm', { locale: es }) : 'Pendiente...'}
                    </TableCell>
                    <TableCell className="text-right">{log.mileage.toLocaleString('es-CL')} km</TableCell>
                    <TableCell className="text-right">{log.liters.toFixed(2)} L</TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      {log.kmPerLiter ? log.kmPerLiter.toFixed(2) : '-'}
                    </TableCell>
                    <TableCell className="text-right font-bold text-amber-600">
                      {log.litersPerKm ? log.litersPerKm.toFixed(2) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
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
                                        Esta acción no se puede deshacer. Se eliminará el registro de carga de combustible del {log.timestamp ? format(log.timestamp.toDate(), 'dd/MM/yyyy') : ''} y se recalculará el rendimiento del siguiente registro si existe.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDelete(log)}>Sí, Eliminar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No hay registros de combustible en el rango de fechas seleccionado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
