
'use client';
import type { Talk } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PrintableTalkReportProps {
  talk: Talk;
  minabusLogoUrl: string;
}

export function generatePrintableTalkReportHTML({ talk, minabusLogoUrl }: PrintableTalkReportProps): string {
    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy", { locale: es });

    const detailItem = (label: string, value: string) => `
        <div style="margin-bottom: 12px;">
            <p style="font-size: 10pt; color: #555; text-transform: uppercase; margin: 0 0 4px 0;">${label}</p>
            <p style="font-size: 12pt; font-weight: 600; margin: 0;">${value}</p>
        </div>
    `;
    
    const participantsRows = talk.participants.map(p => `
        <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 8px;">${p.name}</td>
            <td style="padding: 8px;">${p.rut}</td>
            <td style="padding: 8px; border-left: 1px solid #ddd; height: 25px;"></td>
        </tr>
    `).join('');

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Registro de Charla - ${talk.topic}</title>
        <style>
            body { font-family: Arial, sans-serif; color: #333; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { width: 210mm; min-height: 297mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; }
            @page { size: A4; margin: 15mm; }
        </style>
    </head>
    <body>
        <div class="page">
            <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1A4A8D; padding-bottom: 12px; margin-bottom: 24px;">
                <div>
                    <h1 style="color: #1A4A8D; margin: 0; font-size: 22pt; font-weight: bold;">Registro de Charla de Seguridad</h1>
                </div>
                <img src="${minabusLogoUrl}" alt="Logo Minabus" style="width: 150px; height: auto;" />
            </header>
            
            <section style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
                ${detailItem("Tema", talk.topic)}
                ${detailItem("Fecha", format(talk.date.toDate(), 'dd MMMM yyyy, HH:mm', { locale: es }))}
                ${detailItem("Realizada por", talk.presenter)}
            </section>
            
            <section>
                 <h2 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Registro de Asistencia</h2>
                 <table style="width: 100%; border-collapse: collapse; font-size: 10pt;">
                     <thead>
                         <tr style="background-color: #f2f2f2; font-weight: bold;">
                             <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Nombre Completo</th>
                             <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">RUT</th>
                             <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd; width: 40%;">Firma</th>
                         </tr>
                     </thead>
                     <tbody>
                        ${participantsRows}
                     </tbody>
                 </table>
                 ${talk.signatureSheetUrl ? `<p style="font-size: 10pt; margin-top: 24px;">* Se adjunta hoja de firmas digitalizada: <a href="${talk.signatureSheetUrl}">Ver Documento</a></p>` : ''}
            </section>

             <footer style="margin-top: 40px; padding-top: 16px; border-top: 1px solid #ccc; text-align: center; font-size: 9pt; color: #777;">
                <p>Generado el ${reportDate}</p>
            </footer>
        </div>
    </body>
    </html>
    `;
}
