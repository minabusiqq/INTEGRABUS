'use client';
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { deleteFuelLog } from '@/lib/fuel-actions';
import { useSettings } from '@/firebase/settings-provider';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function FuelHistoryTable({ fuelLogs, vehicle }: any) {
  const { toast } = useToast();
  const db = useFirestore();
  const { minabusLogoUrl } = useSettings();

  // Función de extracción de fecha blindada para evitar el error de los guiones "---"
  const getDisplayDate = (log: any) => {
    // Si ya existe el string de fecha guardado directamente
    if (log.date) {
      return `${log.date} ${log.time || ''}`;
    }
    
    // Fallback: Extraer del objeto timestamp de Firestore
    const ts = log.timestamp;
    if (ts) {
      try {
        const date = ts.toDate ? ts.toDate() : (ts.seconds ? new Date(ts.seconds * 1000) : new Date(ts));
        if (date instanceof Date && !isNaN(date.getTime())) {
          return format(date, 'yyyy-MM-dd HH:mm');
        }
      } catch (e) {
        return '---';
      }
    }
    return '---';
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    if (!win) {
      alert("Por favor, habilita las ventanas emergentes para generar el PDF.");
      return;
    }
    
    const rows = fuelLogs.map((l: any) => {
      const kmL = l.kmPerLiter && Number(l.kmPerLiter) > 0 ? Number(l.kmPerLiter).toFixed(2) : '---';
      return `
        <tr>
          <td style="padding:10px; border:1px solid #ddd; font-size: 12px;">${getDisplayDate(l)}</td>
          <td style="padding:10px; border:1px solid #ddd; text-align:right; font-size: 12px;">${Number(l.mileage || 0).toLocaleString('es-CL')} km</td>
          <td style="padding:10px; border:1px solid #ddd; text-align:right; font-size: 12px;">${Number(l.liters || 0).toFixed(2)} L</td>
          <td style="padding:10px; border:1px solid #ddd; text-align:right; font-weight:bold; color:#1e40af; font-size: 12px;">${kmL}</td>
        </tr>
      `;
    }).join('');

    win.document.write(`
      <html>
      <head>
        <title>Reporte Combustible - ${vehicle?.licensePlate || 'Flota'}</title>
        <style>
          body { font-family: sans-serif; padding: 40px; color: #333; }
          .header-box { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #1e3a8a; padding-bottom: 15px; margin-bottom: 20px; }
          .logo { height: 60px; max-width: 250px; object-fit: contain; }
          h1 { color: #1e3a8a; margin: 0; font-size: 24px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #f1f5f9; padding: 12px; border: 1px solid #ddd; text-align: left; font-size: 13px; font-weight: bold; }
          th.right { text-align: right; }
          td { padding: 10px; border: 1px solid #ddd; }
          .footer { margin-top: 30px; font-size: 10px; color: #666; text-align: center; border-top: 1px solid #eee; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header-box">
          <div>
            <h1>Rendición de Combustible</h1>
            <p style="margin: 5px 0 0; font-size: 14px;">Vehículo: <strong>${vehicle?.licensePlate || 'General'}</strong></p>
            <p style="margin: 2px 0 0; font-size: 11px; color: #666;">Generado el: ${format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
          </div>
          <img src="${minabusLogoUrl}" class="logo" />
        </div>
        <table>
          <thead>
            <tr>
              <th>FECHA Y HORA</th>
              <th class="right">KILOMETRAJE</th>
              <th class="right">LITROS</th>
              <th class="right">KM/L (RENDIMIENTO)</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="footer">Sistema IntegraBus | MinaBus @2025 - Documento Oficial de Auditoría Interna</div>
        <script>
          window.onload = () => {
            setTimeout(() => {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `);
    win.document.close();
  };

  const handleDelete = async (logId: string) => {
    if (!confirm("¿Deseas eliminar este registro de carga? Esta acción es irreversible.")) return;
    try {
      await deleteFuelLog(db, vehicle?.id, logId);
      toast({ title: "REGISTRO ELIMINADO" });
      window.location.reload(); 
    } catch (e) {
      toast({ variant: "destructive", title: "ERROR AL ELIMINAR" });
    }
  };

  return (
    <Card className="border-t-4 border-t-blue-900 shadow-xl mt-6 overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between bg-slate-50 border-b gap-4">
        <div>
          <CardTitle className="text-blue-900 font-black uppercase text-sm">Historial de Cargas</CardTitle>
          <CardDescription>Registro cronológico de abastecimiento para el vehículo seleccionado</CardDescription>
        </div>
        <Button onClick={handlePrint} className="bg-blue-700 hover:bg-blue-800 font-bold w-full sm:w-auto shadow-lg h-12 uppercase text-xs tracking-widest">
          <Printer className="mr-2 h-4 w-4" /> IMPRIMIR O GUARDAR PDF
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-100 hover:bg-slate-100">
                <TableHead className="font-bold text-slate-700">FECHA Y HORA</TableHead>
                <TableHead className="text-right font-bold text-slate-700">KILOMETRAJE</TableHead>
                <TableHead className="text-right font-bold text-slate-700">LITROS</TableHead>
                <TableHead className="text-right font-bold text-blue-700 uppercase tracking-tighter">KM/L</TableHead>
                <TableHead className="text-right font-bold text-slate-700">ACCIONES</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fuelLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">
                    Seleccione un vehículo con registros para visualizar el historial.
                  </TableCell>
                </TableRow>
              ) : (
                fuelLogs.map((log: any) => {
                  const kmLValue = log.kmPerLiter && Number(log.kmPerLiter) > 0 ? Number(log.kmPerLiter).toFixed(2) : '---';
                  return (
                    <TableRow key={log.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-bold text-[11px] whitespace-nowrap">
                        {getDisplayDate(log)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {Number(log.mileage || 0).toLocaleString('es-CL')} km
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {Number(log.liters || 0).toFixed(2)} L
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-black px-2 py-1 rounded-md ${kmLValue === '---' ? 'text-slate-300' : 'text-blue-600 bg-blue-50'}`}>
                          {kmLValue}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(log.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
