'use client';
import type { Vehicle, TireMeasurement } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getVehicleDisplayName } from '@/lib/utils';

interface PrintableMeasurementReportProps {
  vehicle: Vehicle;
  measurements: TireMeasurement[];
  minabusLogoUrl: string;
}

const getStatusInfo = (grooves: { groove1: number; groove2: number; groove3: number; }): { status: 'Óptimo' | 'Alerta' | 'Crítico', details: string, color: string } => {
    const { groove1, groove2, groove3 } = grooves;
    const allGrooves = [
        { name: 'S1', value: groove1 },
        { name: 'S2', value: groove2 },
        { name: 'S3', value: groove3 },
    ];
    
    let worstGrooveValue = Infinity;
    for (const groove of allGrooves) {
        if (groove.value < worstGrooveValue) {
            worstGrooveValue = groove.value;
        }
    }
    
    const details = allGrooves.map(g => `${g.name}: ${g.value.toFixed(1)}`).join(', ');

    if (worstGrooveValue <= 6.9) {
        return { status: 'Crítico', details, color: '#dc2626' };
    }
    if (worstGrooveValue <= 8.9) {
        return { status: 'Alerta', details, color: '#f59e0b' };
    }
    return { status: 'Óptimo', details, color: '#16a34a' };
};


export function generatePrintableMeasurementReportHTML({ vehicle, measurements, minabusLogoUrl }: PrintableMeasurementReportProps): string {

    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy 'a las' HH:mm", { locale: es });

    const tableRows = measurements.map(m => {
        const statusInfo = getStatusInfo(m);
        return `
            <tr key=${m.id} style="break-inside: avoid; border-bottom: 1px solid #eee;">
                <td style="padding: 8px; white-space: nowrap;">${m.measuredAt ? format(new Date(m.measuredAt.seconds * 1000), "dd/MM/yy HH:mm", { locale: es }) : 'N/A'}</td>
                <td style="padding: 8px;">${m.tirePositionLabel}</td>
                <td style="padding: 8px;">${m.brand}</td>
                <td style="padding: 8px; text-align: right;">${m.vehicleMileage.toLocaleString('es-CL')} km</td>
                <td style="padding: 8px; font-weight: bold; text-align: center; color: white; background-color: ${statusInfo.color};">${statusInfo.status}</td>
                <td style="padding: 8px;">${m.groove1.toFixed(1)}</td>
                <td style="padding: 8px;">${m.groove2.toFixed(1)}</td>
                <td style="padding: 8px;">${m.groove3.toFixed(1)}</td>
                <td style="padding: 8px; min-width: 150px;">${m.notes || '-'}</td>
                <td style="padding: 8px; min-width: 150px;">${m.recommendations || '-'}</td>
            </tr>
        `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
          <meta charset="UTF-8">
          <title>Informe de Medición de Neumáticos - ${getVehicleDisplayName(vehicle)}</title>
          <style>
              body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .page { width: 297mm; min-height: 210mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; }
              @page { size: A4 landscape; margin: 15mm; }
              th, td { border: 1px solid #ddd; }
          </style>
      </head>
      <body>
          <div class="page">
              <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #ccc; padding-bottom: 1rem; margin-bottom: 2rem;">
                <div>
                  <h1 style="font-size: 24pt; margin: 0; color: #1A4A8D;">Informe de Medición de Neumáticos</h1>
                  <p style="font-size: 12pt; color: #555; margin: 0;">Vehículo: ${getVehicleDisplayName(vehicle)} (${vehicle.licensePlate})</p>
                  <p style="font-size: 12pt; color: #555; margin: 0;">Año: ${vehicle.year}</p>
                </div>
                <div style="text-align: right;">
                  <img src="${minabusLogoUrl}" alt="Logo" style="max-width: 150px; margin-bottom: 1rem;" />
                  <p style="font-size: 10pt; color: #555; margin: 0;">Fecha del Informe:</p>
                  <p style="font-size: 10pt; color: #555; margin: 0; font-weight: bold;">${reportDate}</p>
                </div>
              </header>
              
              <main>
                <table style="width: 100%; border-collapse: collapse; font-size: 9pt;">
                  <thead>
                    <tr style="background-color: #f2f2f2; font-weight: bold;">
                      <th style="padding: 10px; text-align: left;">Fecha</th>
                      <th style="padding: 10px; text-align: left;">Neumático</th>
                      <th style="padding: 10px; text-align: left;">Marca</th>
                      <th style="padding: 10px; text-align: right;">Kilometraje</th>
                      <th style="padding: 10px; text-align: center;">Estado</th>
                      <th style="padding: 10px; text-align: left;">Surco 1 (mm)</th>
                      <th style="padding: 10px; text-align: left;">Surco 2 (mm)</th>
                      <th style="padding: 10px; text-align: left;">Surco 3 (mm)</th>
                      <th style="padding: 10px; text-align: left;">Observaciones</th>
                      <th style="padding: 10px; text-align: left;">Recomendaciones</th>
                    </tr>
                  </thead>
                  <tbody>
                      ${tableRows}
                  </tbody>
                </table>
              </main>
              
              <footer style="margin-top: 40px; padding-top: 16px; border-top: 1px solid #ccc; text-align: center; font-size: 10pt; color: #888;">
                <p>INTEGRABUS | UN SISTEMA CREADO POR MINABUS TODOS LOS DERECHOS RESERVADOS @2025</p>
              </footer>
          </div>
      </body>
      </html>
    `;
}
