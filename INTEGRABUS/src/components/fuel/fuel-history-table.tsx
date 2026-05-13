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
        <td style="padding:10px; border:1px solid #ddd;">${l.date} ${l.time}</td>
        <td style="padding:10px; border:1px solid #ddd; text-align:right;">${l.mileage.toLocaleString()} km</td>
        <td style="padding:10px; border:1px solid #ddd; text-align:right;">${l.liters} L</td>
        <td style="padding:10px; border:1px solid #ddd; text-align:right; font-weight:bold; color:#1e40af;">${l.kmPerLiter || '0.00'}</td>
      </tr>
    `).join('');
    win.document.write(`
      <html><body style="font-family:sans-serif; padding:40px;">
        <h1 style="color:#1e3a8a; border-bottom: 2px solid #1e3a8a;">Reporte Combustible: ${vehicle?.licensePlate || ''}</h1>
        <table style="width:100%; border-collapse:collapse; margin-top:20px;">
          <thead style="background:#f1f5f9;"><tr><th>FECHA</th><th>KILOMETRAJE</th><th>LITROS</th><th>KM/L</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <script>window.onload = () => window.print();</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleDelete = async (logId: string) => {
    if (!confirm("¿Deseas eliminar este registro de carga?")) return;
    try {
      await deleteFuelLog(db, vehicle.id, logId);
      toast({ title: "REGISTRO ELIMINADO" });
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
          <CardDescription>Visualización y reporte de combustible</CardDescription>
        </div>
        <Button onClick={handlePrint} className="bg-blue-700 hover:bg-blue-800 font-bold">
          <Printer className="mr-2 h-4 w-4" /> IMPRIMIR REPORTE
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
              <TableRow key={log.id}>
                <TableCell className="font-bold text-xs">{log.date} {log.time}</TableCell>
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
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}