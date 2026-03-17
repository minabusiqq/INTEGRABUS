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

const getStatusInfo = (grooves: { groove1: number; groove2: number; groove3: number; }): { status: string, color: string } => {
    const worstGrooveValue = Math.min(grooves.groove1, grooves.groove2, grooves.groove3);
    if (worstGrooveValue <= 6.9) return { status: 'Crítico', color: '#dc2626' };
    if (worstGrooveValue <= 8.9) return { status: 'Alerta', color: '#f59e0b' };
    return { status: 'Óptimo', color: '#16a34a' };
};


export function generatePrintableMeasurementReportHTML({ vehicle, measurements, minabusLogoUrl }: PrintableMeasurementReportProps): string {
    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy", { locale: es });

    // Agrupamos por sesión para el reporte impreso
    const sessionsMap: Record<string, { date: Date, mileage: number, tires: TireMeasurement[] }> = {};
    measurements.forEach(m => {
        const dateObj = m.measuredAt?.toDate ? m.measuredAt.toDate() : new Date();
        const key = dateObj.getTime().toString();
        if (!sessionsMap[key]) sessionsMap[key] = { date: dateObj, mileage: m.vehicleMileage, tires: [] };
        sessionsMap[key].tires.push(m);
    });

    const sessionsHTML = Object.values(sessionsMap)
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .map(session => {
            const tableRows = session.tires.map(m => {
                const status = getStatusInfo(m);
                return `
                    <tr style="border-bottom: 1px solid #eee;">
                        <td style="padding: 8px;">${m.tirePositionLabel}</td>
                        <td style="padding: 8px;">${m.brand}</td>
                        <td style="padding: 8px; font-weight: bold; text-align: center; color: white; background-color: ${status.color};">${status.status}</td>
                        <td style="padding: 8px; text-align: center;">${m.groove1.toFixed(1)}</td>
                        <td style="padding: 8px; text-align: center;">${m.groove2.toFixed(1)}</td>
                        <td style="padding: 8px; text-align: center;">${m.groove3.toFixed(1)}</td>
                        <td style="padding: 8px;">${m.notes || '-'}</td>
                    </tr>
                `;
            }).join('');

            return `
                <div style="margin-bottom: 30px; page-break-inside: avoid;">
                    <div style="background: #f4f4f5; padding: 10px; border-left: 5px solid #1A4A8D; display: flex; justify-content: space-between;">
                        <span style="font-weight: bold;">SESIÓN: ${format(session.date, "dd/MM/yyyy HH:mm", { locale: es })}</span>
                        <span style="font-weight: bold;">KM: ${session.mileage.toLocaleString('es-CL')}</span>
                    </div>
                    <table style="width: 100%; border-collapse: collapse; font-size: 9pt;">
                        <thead>
                            <tr style="background-color: #eee;">
                                <th style="padding: 8px; text-align: left;">Neumático</th>
                                <th style="padding: 8px; text-align: left;">Marca</th>
                                <th style="padding: 8px; text-align: center;">Estado</th>
                                <th style="padding: 8px; text-align: center;">S1</th>
                                <th style="padding: 8px; text-align: center;">S2</th>
                                <th style="padding: 8px; text-align: center;">S3</th>
                                <th style="padding: 8px; text-align: left;">Observaciones</th>
                            </tr>
                        </thead>
                        <tbody>${tableRows}</tbody>
                    </table>
                </div>
            `;
        }).join('');

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
          <meta charset="UTF-8">
          <title>Informe Neumáticos - ${getVehicleDisplayName(vehicle)}</title>
          <style>
              body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .page { width: 210mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; }
              @page { size: A4 portrait; margin: 15mm; }
              table, th, td { border: 1px solid #ddd; }
          </style>
      </head>
      <body>
          <div class="page">
              <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #ccc; padding-bottom: 1rem; margin-bottom: 2rem;">
                <div>
                  <h1 style="font-size: 20pt; margin: 0; color: #1A4A8D;">Seguimiento de Neumáticos</h1>
                  <p style="font-size: 12pt; color: #555; margin: 0;">Vehículo: ${getVehicleDisplayName(vehicle)} (${vehicle.licensePlate})</p>
                </div>
                <img src="${minabusLogoUrl}" alt="Logo" style="max-width: 120px;" />
              </header>
              <main>${sessionsHTML}</main>
              <footer style="margin-top: 40px; text-align: center; font-size: 8pt; color: #888;">
                <p>Generado el ${reportDate} - IntegraBus | MinaBus Todos los derechos reservados @2025</p>
              </footer>
          </div>
      </body>
      </html>
    `;
}
