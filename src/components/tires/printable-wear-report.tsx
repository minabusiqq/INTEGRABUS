'use client';
import type { Vehicle, TireMeasurement } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getVehicleDisplayName } from '@/lib/utils';

interface PrintableWearReportProps {
  vehicle: Vehicle;
  tireTrends: Record<string, TireMeasurement[]>;
  minabusLogoUrl: string;
}

const getStatusColor = (value: number) => {
    if (value <= 6.9) return '#dc2626'; // Rojo
    if (value <= 8.9) return '#f59e0b'; // Naranja
    return '#16a34a'; // Verde
};

export function generatePrintableWearReportHTML({ vehicle, tireTrends, minabusLogoUrl }: PrintableWearReportProps): string {
    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy HH:mm", { locale: es });

    const rows = Object.entries(tireTrends).map(([posId, measurements]) => {
        const last = measurements[0];
        const first = measurements[measurements.length - 1];
        const totalWear = first.averageDepth - last.averageDepth;
        const color = getStatusColor(last.averageDepth);

        return `
            <tr style="border-bottom: 1px solid #eee; break-inside: avoid;">
                <td style="padding: 12px; font-weight: bold; text-transform: uppercase; font-size: 10pt;">${last.tirePositionLabel}</td>
                <td style="padding: 12px; text-align: center;">${last.brand}</td>
                <td style="padding: 12px; text-align: center; font-weight: bold;">${first.averageDepth.toFixed(1)} mm</td>
                <td style="padding: 12px; text-align: center; font-weight: bold; color: ${color};">${last.averageDepth.toFixed(1)} mm</td>
                <td style="padding: 12px; text-align: center; font-weight: bold; color: #b45309; background: #fffbeb;">
                    ${totalWear > 0 ? `-${totalWear.toFixed(1)} mm` : '0.0 mm'}
                </td>
                <td style="padding: 12px; font-size: 9pt;">${last.recommendations || '-'}</td>
            </tr>
        `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
          <meta charset="UTF-8">
          <title>Análisis de Desgaste - ${vehicle.busNumber}</title>
          <style>
              body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .page { width: 210mm; min-height: 297mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; }
              @page { size: A4 portrait; margin: 15mm; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th { background-color: #1A4A8D; color: white; padding: 10px; text-align: left; font-size: 10pt; text-transform: uppercase; }
              td { border: 1px solid #eee; }
          </style>
      </head>
      <body>
          <div class="page">
              <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1A4A8D; padding-bottom: 1rem; margin-bottom: 2rem;">
                <div>
                  <h1 style="font-size: 22pt; margin: 0; color: #1A4A8D;">Análisis de Desgaste de Neumáticos</h1>
                  <p style="font-size: 12pt; color: #555; margin: 5px 0 0;">Vehículo: <strong>${getVehicleDisplayName(vehicle)} (${vehicle.licensePlate})</strong></p>
                </div>
                <div style="text-align: right;">
                    <img src="${minabusLogoUrl}" alt="Logo" style="max-width: 140px; margin-bottom: 5px;" />
                    <p style="font-size: 9pt; color: #777; margin: 0;">Generado el: ${reportDate}</p>
                </div>
              </header>

              <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <h2 style="font-size: 14pt; margin: 0 0 10px 0; color: #1e293b;">Resumen Ejecutivo</h2>
                <p style="font-size: 10pt; margin: 0; line-height: 1.5;">
                    Este informe detalla la evolución del desgaste de los neumáticos desde su primer registro hasta la fecha actual. 
                    Los valores en <span style="color: #b45309; font-weight: bold;">marrón</span> indican la pérdida total de material en milímetros.
                </p>
              </div>
              
              <table>
                <thead>
                    <tr>
                        <th>Posición Rueda</th>
                        <th style="text-align: center;">Marca</th>
                        <th style="text-align: center;">Medida Inicial</th>
                        <th style="text-align: center;">Medida Actual</th>
                        <th style="text-align: center;">Desgaste Total</th>
                        <th>Recomendación</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
              </table>

              <div style="margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr; gap: 50px; text-align: center;">
                <div>
                    <div style="border-top: 1px solid #333; margin-top: 40px; padding-top: 8px; font-size: 10pt;">Responsable de Flota</div>
                </div>
                <div>
                    <div style="border-top: 1px solid #333; margin-top: 40px; padding-top: 8px; font-size: 10pt;">VºBº Gerencia Operaciones</div>
                </div>
              </div>

              <footer style="margin-top: auto; padding-top: 20px; text-align: center; font-size: 8pt; color: #999; border-top: 1px solid #eee;">
                <p>INTEGRABUS | Sistema de Gestión de Activos Críticos | MinaBus @2025</p>
              </footer>
          </div>
      </body>
      </html>
    `;
}
