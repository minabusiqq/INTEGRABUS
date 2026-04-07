'use client';
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { deleteFuelLog } from '@/lib/fuel-actions';

export function FuelHistoryTable({ fuelLogs, vehicle }: any) {
  const { toast } = useToast();
  const db = useFirestore();

  const handlePrint = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const rows = fuelLogs.map((l: any) => `
      <tr>
        <td style="padding:8px; border:1px solid #ddd;">${l.date} ${l.time}</td>
        <td style="padding:8px; border:1px solid #ddd; text-align:right;">${l.mileage.toLocaleString()} km</td>
        <td style="padding:8px; border:1px solid #ddd; text-align:right;">${l.liters} L</td>
        <td style="padding:8px; border:1px solid #ddd; text-align:right; font-weight:bold;">${l.kmPerLiter || '0.00'}</td>
      </tr>
    `).join('');
    win.document.write(`
      <html><body style="font-family:sans-serif; padding:40px;">
        <h1 style="color:#1e3a8a;">Reporte de Combustible: ${vehicle?.licensePlate || 'Flota'}</h1>
        <table style="width:100%; border-collapse:collapse; margin-top:20px;">
          <thead style="background:#f1f5f9;">
            <tr><th>FECHA</th><th>KM</th><th>LITROS</th><th>KM/L</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <script>window.print()</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Seguro que quieres eliminar esta carga?")) return;
    try {
      await deleteFuelLog(db, vehicle.id, id);
      toast({ title: "ELIMINADO CORRECTAMENTE" });
      window.location.reload(); 
    } catch (e) {
      toast({ variant: "destructive", title: "ERROR AL ELIMINAR" });
    }
  };

  return (
    <Card className="border-t-4 border-t-blue-900 shadow-xl mt-6">
      <CardHeader className="flex flex-row items-center justify-between bg-slate-50 border-b">
        <div>
          <CardTitle className="text-blue-900 font-black uppercase text-sm">Historial de Cargas</CardTitle>
          <CardDescription>Registro para rendición de cuentas</CardDescription>
        </div>
        <Button onClick={handlePrint} className="bg-blue-700 hover:bg-blue-800 font-bold shadow-lg">
          <Printer className="mr-2 h-4 w-4" /> IMPRIMIR PARA FINANZAS
        </Button>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-slate-100">
            <TableHead className="font-bold">FECHA</TableHead>
            <TableHead className="text-right font-bold">KM</TableHead>
            <TableHead className="text-right font-bold">LITROS</TableHead>
            <TableHead className="text-right font-bold text-blue-700">KM/L</TableHead>
            <TableHead className="text-right font-bold">ACCIONES</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {fuelLogs.map((log: any) => (
              <TableRow key={log.id} className="hover:bg-slate-50">
                <TableCell className="font-bold text-xs uppercase">{log.date} {log.time}</TableCell>
                <TableCell className="text-right">{log.mileage.toLocaleString()} km</TableCell>
                <TableCell className="text-right">{log.liters.toFixed(2)} L</TableCell>
                <TableCell className="text-right font-black text-blue-600">{log.kmPerLiter || '0.00'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(log.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {fuelLogs.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-slate-400">No hay registros aún</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}