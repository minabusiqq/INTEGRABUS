import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function generatePrintableFuelReportHTML({ vehicle, fuelLogs, dateRange, minabusLogoUrl }: any): string {
    const reportDate = format(new Date(), "dd/MM/yyyy HH:mm");
    
    const getSafeDateStr = (log: any) => {
        if (log.date) return `${log.date} ${log.time || ''}`;
        if (log.timestamp?.toDate) return format(log.timestamp.toDate(), 'dd/MM/yyyy HH:mm', { locale: es });
        return '---';
    };

    const tableRows = fuelLogs.map((log: any) => `
        <tr>
            <td style="border: 1px solid #ddd; padding: 10px; font-size: 11px;">${getSafeDateStr(log)}</td>
            <td style="border: 1px solid #ddd; padding: 10px; text-align: right; font-size: 11px;">${Number(log.mileage || 0).toLocaleString('es-CL')} km</td>
            <td style="border: 1px solid #ddd; padding: 10px; text-align: right; font-size: 11px;">${Number(log.liters || 0).toFixed(2)} L</td>
            <td style="border: 1px solid #ddd; padding: 10px; text-align: right; font-weight: bold; color: #1A4A8D; font-size: 11px;">${log.kmPerLiter && Number(log.kmPerLiter) > 0 ? Number(log.kmPerLiter).toFixed(2) : '---'}</td>
        </tr>
    `).join('');

    return `
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Reporte Combustible - ${vehicle?.licensePlate || 'Flota'}</title>
        <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #1A4A8D; padding-bottom: 10px; }
            .logo { height: 70px; max-width: 200px; object-fit: contain; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #1A4A8D; color: white; padding: 10px; text-align: right; font-size: 11px; }
            th:first-child { text-align: left; }
            td { border-bottom: 1px solid #eee; padding: 10px; }
            .info-bar { margin-top: 20px; background: #f1f5f9; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
        </style>
    </head>
    <body>
        <div class="header">
            <div>
                <h1 style="color: #1A4A8D; margin: 0; font-size: 24px; text-transform: uppercase;">Rendición de Combustible</h1>
                <p style="margin: 0; font-size: 12px; font-weight: bold; color: #666;">MINABUS @2025 - Gestión de Flota</p>
            </div>
            <img src="${minabusLogoUrl}" class="logo" onerror="this.style.display='none'" />
        </div>
        <div class="info-bar">
            <p style="margin: 0; font-size: 13px;"><strong>Vehículo:</strong> ${vehicle?.licensePlate || '---'}</p>
            <p style="margin: 5px 0 0 0; font-size: 13px;"><strong>Fecha Reporte:</strong> ${reportDate}</p>
        </div>
        <table>
            <thead>
                <tr>
                    <th>FECHA Y HORA</th>
                    <th>KILOMETRAJE</th>
                    <th>LITROS</th>
                    <th>KM/L (RENDIMIENTO)</th>
                </tr>
            </thead>
            <tbody>${tableRows}</tbody>
        </table>
        <div style="margin-top: 30px; text-align: center; font-size: 10px; color: #999;">
            Este es un documento oficial generado por el Sistema IntegraBus de MinaBus. Cualquier alteración invalida este reporte.
        </div>
        <script>window.onload = () => { window.print(); }</script>
    </body>
    </html>
    `;
}
