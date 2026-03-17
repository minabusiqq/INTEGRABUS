'use client';
import type { ServiceSchedule, Vehicle } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getVehicleDisplayName } from '@/lib/utils';
import { PLACEHOLDER_VEHICLE_IMAGE } from '@/lib/constants';

interface PrintableScheduleReportProps {
  schedule: ServiceSchedule;
  vehicle?: Vehicle;
  driver1Name?: string;
  driver2Name?: string;
  minabusLogoUrl: string;
}

export function generatePrintableScheduleHTML({ schedule, vehicle, driver1Name, driver2Name, minabusLogoUrl }: PrintableScheduleReportProps): string {
    
    const vehiclePhotoUrl = vehicle?.photoUrl || PLACEHOLDER_VEHICLE_IMAGE;

    const renderDetailItem = (label: string, value?: string | null) => {
        if (!value) return '';
        return `
            <div style="break-inside: avoid; margin-bottom: 12px;">
                <p style="font-size: 9pt; color: #555; text-transform: uppercase; margin: 0 0 2px 0;">${label}</p>
                <p style="font-size: 12pt; font-weight: 600; margin: 0;">${value}</p>
            </div>
        `;
    }

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Orden de Servicio - ${schedule.id}</title>
        <style>
            body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { width: 210mm; min-height: 297mm; padding: 15mm; box-sizing: border-box; margin: 0 auto; display: flex; flex-direction: column; }
            @page { size: A4; margin: 0; }
        </style>
    </head>
    <body>
        <div class="page">
            <header style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1A4A8D; padding-bottom: 12px; flex-shrink: 0;">
                <div>
                    <h1 style="color: #1A4A8D; margin: 0; font-size: 28pt; font-weight: bold;">Orden de Servicio</h1>
                    <p style="margin: 4px 0 0; font-size: 12pt; color: #555;">ID de Servicio: ${schedule.id}</p>
                </div>
                <img src="${minabusLogoUrl}" alt="Integrabus Logo" style="width: 160px; height: auto; object-fit: contain;" />
            </header>
            
            <main style="flex-grow: 1; padding-top: 24px;">
                <section>
                    <div style="display: flex; justify-content: space-between; gap: 30px;">
                        <div style="flex: 1;">
                            <h2 style="font-size: 16pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Detalles del Servicio</h2>
                            <div style="display: grid; grid-template-columns: 1fr; gap: 12px;">
                                ${renderDetailItem("Cliente", schedule.client)}
                                ${renderDetailItem("Servicio", schedule.serviceDescription)}
                                ${renderDetailItem("Detalles Spot", schedule.spotServiceDetails)}
                                ${renderDetailItem("Origen", schedule.origin)}
                                ${renderDetailItem("Destino", schedule.destination)}
                                ${renderDetailItem("Paradas Intermedias", schedule.intermediateStops)}
                            </div>
                        </div>
                        <div style="flex: 1;">
                            <h2 style="font-size: 16pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Horarios y Estado</h2>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                                ${renderDetailItem("Fecha", format(new Date(schedule.date + 'T00:00:00'), 'dd MMMM, yyyy', { locale: es }))}
                                ${renderDetailItem("Estado", schedule.status)}
                                ${renderDetailItem("Hora en Base", schedule.timeAtBase)}
                                ${renderDetailItem("Hora Postura", schedule.timeAtPosition)}
                                ${renderDetailItem("Inicio de Servicio", schedule.serviceStartTime)}
                                ${renderDetailItem("Hora Estimada Llegada", schedule.estimatedArrivalTime)}
                            </div>
                        </div>
                    </div>
                </section>

                <section style="margin-top: 24px;">
                    <h2 style="font-size: 16pt; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #36a9e1; padding-bottom: 6px; margin-bottom: 12px;">Recursos Asignados</h2>
                    <div style="display: flex; justify-content: space-between; gap: 30px; align-items: flex-start;">
                        <div style="flex: 1; display: grid; grid-template-columns: 1fr; gap: 12px;">
                            ${renderDetailItem("Conductor Principal", driver1Name)}
                            ${renderDetailItem("Segundo Conductor", driver2Name)}
                            ${vehicle ? renderDetailItem("Vehículo", getVehicleDisplayName(vehicle)) : ''}
                            ${vehicle ? renderDetailItem("Patente", vehicle.licensePlate) : ''}
                        </div>
                        <div style="flex: 1; text-align: right;">
                            <img src="${vehiclePhotoUrl}" alt="Foto del Vehículo" width="220" height="165" style="border-radius: 8px; border: 1px solid #ddd; object-fit: cover;" />
                        </div>
                    </div>
                </section>
            </main>
            
            <footer style="padding-top: 12px; border-top: 1px solid #ccc; text-align: center; font-size: 9pt; color: #777; flex-shrink: 0; margin-top: 24px;">
                <p>INTEGRABUS | UN SISTEMA CREADO POR MINABUS TODOS LOS DERECHOS RESERVADOS @2025</p>
            </footer>
        </div>
    </body>
    </html>
    `;
}
