'use client';
import type { Driver } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';

interface PrintableDriverReportProps {
  driver: Driver;
  minabusLogoUrl: string;
}

export function generatePrintableDriverReportHTML({ driver, minabusLogoUrl }: PrintableDriverReportProps): string {
    const reportDate = format(new Date(), "dd 'de' MMMM, yyyy", { locale: es });
    const driverPhotoUrl = driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE;

    const toLocalDate = (dateString?: string | null) => {
        if (!dateString) return 'No especificado';
        return new Date(dateString + 'T00:00:00').toLocaleDateString('es-CL', { timeZone: 'UTC' });
    };

    const renderDetailItem = (label: string, value?: string | null) => `
        <div style="break-inside: avoid; margin-bottom: 12px; padding: 8px; border-radius: 4px; background: #f9fafb;">
            <p style="font-size: 9pt; color: #555; text-transform: uppercase; margin: 0 0 2px 0;">${label}</p>
            <p style="font-size: 11pt; font-weight: 600; margin: 0;">${value || 'No especificado'}</p>
        </div>
    `;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Ficha Conductor - ${driver.fullName}</title>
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
                    <h1 style="color: #1A4A8D; margin: 0; font-size: 24pt; font-weight: bold;">Ficha de Conductor</h1>
                    <p style="margin: 4px 0 0; font-size: 11pt; color: #555;">Generado el ${reportDate}</p>
                </div>
                <img src="${minabusLogoUrl}" alt="Integrabus Logo" style="width: 150px; height: auto; object-fit: contain;" />
            </header>
            
            <main style="flex-grow: 1; padding-top: 24px;">
                <section style="display: flex; gap: 24px; align-items: flex-start; margin-bottom: 24px;">
                    <img src="${driverPhotoUrl}" alt="Foto del Conductor" width="120" height="120" style="border-radius: 8px; border: 1px solid #ddd; object-fit: cover;" />
                    <div style="flex: 1;">
                        <h2 style="font-size: 20pt; font-weight: bold; margin: 0 0 4px 0;">${driver.fullName}</h2>
                        <p style="font-size: 12pt; color: #555; margin: 0;">RUT: ${driver.rut}</p>
                        <p style="font-size: 12pt; color: #555; margin: 0;">Email: ${driver.email}</p>
                        <p style="font-size: 12pt; color: #555; margin: 0;">Teléfono: ${driver.phone}</p>
                    </div>
                </section>
                
                <section style="margin-bottom: 24px;">
                    <h3 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Información Personal y de Contacto</h3>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                        ${renderDetailItem("Estado", driver.status)}
                        ${renderDetailItem("Dirección", driver.address)}
                        ${renderDetailItem("Fecha de Nacimiento", toLocalDate(driver.birthDate))}
                        ${renderDetailItem("Nacionalidad", driver.nationality)}
                        ${renderDetailItem("Sexo", driver.sex)}
                    </div>
                </section>
                
                <section style="margin-bottom: 24px;">
                    <h3 style="font-size: 14pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Licencias y Exámenes</h3>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                        ${renderDetailItem("Licencias", (driver.licenses ?? []).join(', '))}
                        ${renderDetailItem("Vencimiento Licencia", toLocalDate(driver.licenseExpiryDate))}
                        ${renderDetailItem("Próximo Examen Ocupacional", toLocalDate(driver.nextOccupationalExamDate))}
                        ${renderDetailItem("Próximo Examen Gran Altura", toLocalDate(driver.proximosExamenesGranAlturaGeografica))}
                        ${renderDetailItem("Próxima Ev. Psicolaboral", toLocalDate(driver.proximaEvaluacionPsicolaboral))}
                    </div>
                </section>
            </main>
            
            <footer style="padding-top: 12px; border-top: 1px solid #ccc; text-align: center; font-size: 9pt; color: #777; flex-shrink: 0; margin-top: auto;">
                <p>INTEGRABUS | UN SISTEMA CREADO POR MINABUS TODOS LOS DERECHOS RESERVADOS @2025</p>
            </footer>
        </div>
    </body>
    </html>
    `;
}
