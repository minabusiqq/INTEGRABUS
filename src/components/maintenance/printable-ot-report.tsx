'use client';
import type { Novedad } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PrintableOTProps {
    otData: {
        otNumber: string;
        maintenanceType: string;
        company: string;
        mechanic: string;
        workDescription: string;
    };
    novedad: Novedad;
    minabusLogoUrl: string;
}

export function generatePrintableOTHTML({ otData, novedad, minabusLogoUrl }: PrintableOTProps): string {
    const creationDate = format(new Date(), "dd 'de' MMMM, yyyy", { locale: es });

    const detailItem = (label: string, value?: string | number | null) => `
        <div style="margin-bottom: 12px;">
            <p style="font-size: 10pt; color: #555; text-transform: uppercase; margin: 0 0 4px 0;">${label}</p>
            <p style="font-size: 12pt; font-weight: 600; margin: 0; padding: 8px; background: #f9fafb; border-radius: 4px;">${value || 'No especificado'}</p>
        </div>
    `;
    
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Orden de Trabajo - ${otData.otNumber}</title>
        <style>
            body { font-family: Arial, sans-serif; color: #333; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { width: 210mm; min-height: 297mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; }
            @page { size: A4; margin: 15mm; }
        </style>
    </head>
    <body>
        <div class="page">
             <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1A4A8D; padding-bottom: 12px;">
                <div>
                    <h1 style="color: #1A4A8D; margin: 0; font-size: 24pt; font-weight: bold;">Orden de Trabajo</h1>
                    <p style="margin: 4px 0 0; font-size: 11pt; color: #555;">Nº de OT: <strong>${otData.otNumber}</strong></p>
                    <p style="margin: 4px 0 0; font-size: 11pt; color: #555;">Fecha de Emisión: ${creationDate}</p>
                </div>
                <img src="${minabusLogoUrl}" alt="Logo Minabus" style="width: 150px; height: auto; object-fit: contain;" />
            </header>

            <main style="padding-top: 24px;">
                <section style="margin-bottom: 24px;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px;">
                        <div>
                             <h2 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Datos del Vehículo</h2>
                             ${detailItem("Vehículo", `${novedad.vehicleBusNumber} (${novedad.vehicleLicensePlate})`)}
                             ${detailItem("Reportado por", novedad.driver1Name)}
                             ${detailItem("Fecha de Falla", format(novedad.createdAt.toDate(), "dd/MM/yyyy HH:mm", { locale: es }))}
                        </div>
                         <div>
                            <h2 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Asignación de Taller</h2>
                            ${detailItem("Tipo de Mantenimiento", otData.maintenanceType)}
                            ${detailItem("Empresa/Taller", otData.company)}
                            ${detailItem("Mecánico Asignado", otData.mechanic)}
                        </div>
                    </div>
                </section>

                <section style="margin-bottom: 24px;">
                    <h2 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Descripción de la Falla y Trabajos a Realizar</h2>
                    ${detailItem("Relato del Conductor / Falla Reportada", novedad.conductorRelato || novedad.description)}
                    ${detailItem("Trabajos Solicitados", otData.workDescription)}
                </section>
                
                <section style="margin-top: 48px;">
                    <h2 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Observaciones del Taller y VºBº</h2>
                    <div style="border: 1px solid #ccc; height: 150px; border-radius: 4px; margin-bottom: 48px;"></div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 48px; text-align: center; font-size: 11pt;">
                        <div>
                            <div style="border-top: 1px solid #333; padding-top: 8px; margin: 0 auto; width: 250px;">
                                <p>Firma y Timbre Taller</p>
                            </div>
                        </div>
                        <div>
                            <div style="border-top: 1px solid #333; padding-top: 8px; margin: 0 auto; width: 250px;">
                                <p>Firma Supervisor Minabus</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    </body>
    </html>
    `;
}
