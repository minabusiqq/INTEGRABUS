'use client';
import type { Novedad, NovedadHistoryEntry } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PrintableNovedadReportProps {
  novedad: Novedad;
  history: NovedadHistoryEntry[];
  minabusLogoUrl: string;
}

const statusLabels: { [key: string]: string } = {
  alerta_roja: 'Alerta Roja',
  investigacion: 'Investigación',
  plan_de_accion: 'Plan de Acción',
  alerta_amarilla: 'Alerta Amarilla',
  registro_de_falla: 'Registro de Falla',
  orden_de_trabajo: 'Orden de Trabajo',
  cerrado: 'Cerrado',
};

// Función auxiliar para convertir cualquier formato de fecha de Firestore a Date
const ensureDate = (val: any): Date => {
  if (!val) return new Date();
  if (val instanceof Date) return val;
  if (typeof val.toDate === 'function') return val.toDate();
  if (val.seconds !== undefined) return new Date(val.seconds * 1000);
  const parsed = new Date(val);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
};

export function generatePrintableNovedadReportHTML({ novedad, history, minabusLogoUrl }: PrintableNovedadReportProps): string {
    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy", { locale: es });
    
    const detailItem = (label: string, value?: string | number | null) => `
        <div style="break-inside: avoid; margin-bottom: 12px; padding: 8px; border-radius: 4px; background: #f9fafb;">
            <p style="font-size: 9pt; color: #555; text-transform: uppercase; margin: 0 0 2px 0;">${label}</p>
            <p style="font-size: 11pt; font-weight: 600; margin: 0;">${value || 'No especificado'}</p>
        </div>
    `;

    const sectionTitle = (title: string) => `
        <h3 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-top: 24px; margin-bottom: 12px;">${title}</h3>
    `;

    const historyRows = (history || []).map(entry => {
        const entryDate = ensureDate(entry.timestamp);
        return `
            <tr style="break-inside: avoid; border-bottom: 1px solid #eee; background-color: #fff;">
                <td style="padding: 8px; white-space: nowrap;">${format(entryDate, "dd/MM/yy HH:mm", { locale: es })}</td>
                <td style="padding: 8px;">${statusLabels[entry.status] || entry.status}</td>
                <td style="padding: 8px;">${entry.user ? 'Sistema' : 'N/A'}</td>
                <td style="padding: 8px;">${entry.notes || '-'}</td>
            </tr>
        `;
    }).join('');

    const incidentDate = ensureDate(novedad.incidentTimestamp);

    const historySection = `
        ${sectionTitle("Historial de Cambios de Estado")}
        <table style="width: 100%; border-collapse: collapse; font-size: 10pt; margin-top: 1rem;">
            <thead>
                <tr style="background-color: #f2f2f2; font-weight: bold;">
                    <th style="padding: 8px; text-align: left;">Fecha</th>
                    <th style="padding: 8px; text-align: left;">Nuevo Estado</th>
                    <th style="padding: 8px; text-align: left;">Usuario</th>
                    <th style="padding: 8px; text-align: left;">Notas</th>
                </tr>
            </thead>
            <tbody>
                ${historyRows}
            </tbody>
        </table>
    `;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Informe de Novedad - ${novedad.id}</title>
        <style>
            body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { width: 210mm; min-height: 297mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; display: flex; flex-direction: column; }
            @page { size: A4; margin: 15mm; }
        </style>
    </head>
    <body>
        <div class="page">
            <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1A4A8D; padding-bottom: 12px; flex-shrink: 0;">
                <div>
                    <h1 style="color: #1A4A8D; margin: 0; font-size: 24pt; font-weight: bold;">Informe de Novedad</h1>
                    <p style="margin: 4px 0 0; font-size: 11pt; color: #555;">ID de Caso: ${novedad.id.substring(0, 8)}</p>
                </div>
                <img src="${minabusLogoUrl}" alt="Logo Minabus" style="width: 150px; height: auto; object-fit: contain;" />
            </header>
            
            <main style="flex-grow: 1; padding-top: 24px;">
                ${sectionTitle("Detalles del Evento")}
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                    ${detailItem("Tipo de Novedad", novedad.type === 'incidente' ? 'Incidente de Seguridad' : 'Falla Mecánica')}
                    ${detailItem("Fecha del Evento", format(incidentDate, "dd 'de' MMMM, yyyy HH:mm", { locale: es }))}
                    ${detailItem("Vehículo", `${novedad.vehicleBusNumber} (${novedad.vehicleLicensePlate})`)}
                    ${detailItem("Conductor", novedad.driver1Name)}
                    ${novedad.type === 'incidente' && detailItem("Severidad", (novedad as any).severity)}
                </div>
                
                ${sectionTitle("Descripción")}
                <p style="font-size: 11pt; padding: 8px; background: #f9fafb; border-radius: 4px;">${novedad.description}</p>
                
                ${novedad.type === 'falla_mecanica' && (novedad as any).conductorRelato ? `
                    ${sectionTitle("Relato del Conductor (Falla)")}
                    <p style="font-size: 11pt; padding: 8px; background: #f9fafb; border-radius: 4px;">${(novedad as any).conductorRelato}</p>
                ` : ''}
                
                ${novedad.type === 'incidente' && (novedad as any).planDeAccion ? `
                    ${sectionTitle("Plan de Acción")}
                    <p style="font-size: 11pt; padding: 8px; background: #f9fafb; border-radius: 4px;">${(novedad as any).planDeAccion}</p>
                ` : ''}

                ${novedad.recommendations ? `
                    ${sectionTitle("Recomendaciones")}
                    <p style="font-size: 11pt; padding: 8px; background: #f9fafb; border-radius: 4px;">${novedad.recommendations}</p>
                ` : ''}

                ${historyRows.length > 0 ? historySection : ''}
            </main>
            
            <footer style="padding-top: 12px; border-top: 1px solid #ccc; text-align: center; font-size: 9pt; color: #777; flex-shrink: 0; margin-top: auto;">
                <p>INTEGRABUS | UN SISTEMA CREADO POR MINABUS TODOS LOS DERECHOS RESERVADOS @2025</p>
            </footer>
        </div>
    </body>
    </html>
    `;
}
