'use client';
import type { Vehicle, FuelLog } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getVehicleDisplayName } from '@/lib/utils';

interface PrintableFuelReportProps {
  vehicle: Vehicle;
  fuelLogs: FuelLog[];
  dateRange?: { from?: Date, to?: Date };
  minabusLogoUrl: string;
}

export function generatePrintableFuelReportHTML({ vehicle, fuelLogs, dateRange, minabusLogoUrl }: PrintableFuelReportProps): string {
    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy 'a las' HH:mm", { locale: es });
    
    const dateFilterText = dateRange?.from ?
        (dateRange.to ?
            `del ${format(dateRange.from, 'P', { locale: es })} al ${format(dateRange.to, 'P', { locale: es })}`
            : `para el ${format(dateRange.from, 'P', { locale: es })}`)
        : 'de todos los tiempos';

    const totalKm = fuelLogs.reduce((acc, log) => acc + (log.kilometersTraveled || 0), 0);
    const totalLiters = fuelLogs.reduce((acc, log) => acc + log.liters, 0);
    const avgKmPerLiter = totalLiters > 0 ? totalKm / totalLiters : 0;

    const tableRows = fuelLogs.length > 0 ? fuelLogs.map(log => `
        <tr key=${log.id}>
            <td style="border: 1px solid #ddd; padding: 8px;">${log.timestamp ? format(log.timestamp.toDate(), 'dd/MM/yy HH:mm', { locale: es }) : 'N/A'}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${log.mileage.toLocaleString('es-CL')}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${log.liters.toFixed(2)}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right; font-weight: bold; color: #047857;">${log.kmPerLiter ? log.kmPerLiter.toFixed(2) : '-'}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right; font-weight: bold; color: #b45309;">${log.litersPerKm ? (log.litersPerKm * 100).toFixed(2) : '-'}</td>
        </tr>
    `).join('') : `
        <tr>
            <td colSpan="5" style="text-align: center; padding: 20px; border: 1px solid #ddd;">No hay registros para mostrar.</td>
        </tr>
    `;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Informe de Combustible - ${getVehicleDisplayName(vehicle)}</title>
        <style>
            body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { width: 210mm; min-height: 297mm; padding: 20mm; box-sizing: border-box; margin: 0 auto; }
            @page { size: A4; margin: 0; }
        </style>
    </head>
    <body>
        <div class="page">
            <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #ccc; padding-bottom: 1rem; margin-bottom: 1rem;">
                <div>
                    <h1 style="font-size: 28px; margin: 0; color: #1A4A8D;">Informe de Combustible</h1>
                    <p style="font-size: 14px; color: #555; margin: 0;">Vehículo: <strong>${getVehicleDisplayName(vehicle)} (${vehicle.licensePlate})</strong></p>
                    <p style="font-size: 14px; color: #555; margin: 0;">Filtro de Fecha: ${dateFilterText}</p>
                </div>
                <div style="text-align: right;">
                    <img src="${minabusLogoUrl}" alt="Logo" style="max-width: 150px; margin-bottom: 1rem;" />
                    <p style="font-size: 12px; color: #555; margin: 0;">Generado el:</p>
                    <p style="font-size: 12px; color: #555; margin: 0;"><strong>${reportDate}</strong></p>
                </div>
            </header>
            
            <section style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; background-color: #f9f9f9; padding: 1rem; border-radius: 8px; margin: 2rem 0;">
                <div style="text-align: center;">
                    <div style="font-size: 12px; color: #555;">Distancia Total</div>
                    <div style="font-size: 24px; font-weight: bold; color: #1A4A8D;">${totalKm.toLocaleString('es-CL', { maximumFractionDigits: 1 })} km</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 12px; color: #555;">Consumo Total</div>
                    <div style="font-size: 24px; font-weight: bold; color: #1A4A8D;">${totalLiters.toLocaleString('es-CL', { maximumFractionDigits: 1 })} L</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 12px; color: #555;">Rendimiento Promedio</div>
                    <div style="font-size: 24px; font-weight: bold; color: #1A4A8D;">${avgKmPerLiter.toFixed(2)} km/L</div>
                </div>
            </section>

            <h2 style="font-size: 20px; color: #1A4A8D; border-bottom: 1px solid #eee; padding-bottom: 0.5rem; margin-top: 2rem;">Historial de Cargas</h2>
            <table style="width: 100%; border-collapse: collapse; margin-top: 1rem; font-size: 12px;">
                <thead>
                    <tr style="background-color: #f2f2f2; font-weight: bold;">
                        <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Fecha</th>
                        <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Kilometraje</th>
                        <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Litros</th>
                        <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">km/L</th>
                        <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">L/100km</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        </div>
    </body>
    </html>
  `;
}
