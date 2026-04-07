import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function generatePrintableFuelReportHTML({ vehicle, fuelLogs, dateRange, minabusLogoUrl }: any): string {
    const reportDate = format(new Date(), "dd/MM/yyyy HH:mm");
    
    const getSafeDate = (log: any) => {
        if (log.timestamp?.toDate) return log.timestamp.toDate();
        if (log.date) return new Date(`${log.date}T${log.time || '12:00'}`);
        return new Date();
    };

    const tableRows = fuelLogs.map((log: any) => `
        <tr>
            <td style="border: 1px solid #ddd; padding: 10px;">${format(getSafeDate(log), 'dd/MM/yyyy HH:mm', { locale: es })}</td>
            <td style="border: 1px solid #ddd; padding: 10px; text-align: right;">${log.mileage.toLocaleString('es-CL')} km</td>
            <td style="border: 1px solid #ddd; padding: 10px; text-align: right;">${log.liters.toFixed(2)} L</td>
            <td style="border: 1px solid #ddd; padding: 10px; text-align: right; font-weight: bold; color: #1A4A8D;">${log.kmPerLiter || '0.00'}</td>
        </tr>
    `).join('');

    return `
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Reporte Minabus - ${vehicle?.licensePlate}</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #1A4A8D; padding-bottom: 10px; }
            .logo { height: 70px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #1A4A8D; color: white; padding: 10px; text-align: right; font-size: 11px; }
            th:first-child { text-align: left; }
            td { border-bottom: 1px solid #eee; padding: 10px; font-size: 11px; }
        </style>
    </head>
    <body>
        <div class="header">
            <div>
                <h1 style="color: #1A4A8D; margin: 0;">RENDICIÓN DE COMBUSTIBLE</h1>
                <p style="margin: 0; font-size: 12px;">MINABUS @2025 - Flota Integrabus</p>
            </div>
            <img src="${minabusLogoUrl}" class="logo" />
        </div>
        <div style="margin-top: 20px; background: #f9f9f9; padding: 15px; border-radius: 8px;">
            <p style="margin: 0;"><strong>Vehículo:</strong> ${vehicle?.licensePlate}</p>
            <p style="margin: 5px 0 0 0;"><strong>Fecha Reporte:</strong> ${reportDate}</p>
        </div>
        <table>
            <thead>
                <tr>
                    <th>FECHA Y HORA</th>
                    <th>KILOMETRAJE</th>
                    <th>LITROS</th>
                    <th>RENDIMIENTO (KM/L)</th>
                </tr>
            </thead>
            <tbody>${tableRows}</tbody>
        </table>
        <script>window.onload = () => { window.print(); }</script>
    </body>
    </html>
    `;
}