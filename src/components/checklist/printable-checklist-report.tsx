'use client';

import type { Checklist } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface PrintableChecklistReportProps {
  checklist: Checklist;
  minabusLogoUrl: string;
}

export function generatePrintableChecklistHTML({ checklist, minabusLogoUrl }: PrintableChecklistReportProps): string {

    const formatDate = (dateValue: any) => {
        if (!dateValue) return 'N/A';
        try {
            const date = dateValue.toDate ? dateValue.toDate() : new Date(dateValue);
            return format(date, 'dd/MM/yyyy');
        } catch {
            return 'Fecha Inválida';
        }
    };
    
    const detailItem = (label: string, value?: string | number | null) => `
        <div style="page-break-inside: avoid;">
            <p style="font-size: 9px; color: #666; text-transform: uppercase; margin: 0 0 2px;">${label}</p>
            <p style="font-size: 11px; font-weight: bold; margin: 0;">${value || 'N/A'}</p>
        </div>
    `;

    const checkItem = (label: string, value: 'SI' | 'NO' | undefined, isRisk = false) => {
        let color = '#333';
        let symbol = '—';
        
        if (value === 'SI') {
            color = isRisk ? '#dc2626' : '#16a34a';
            symbol = '✔ SI';
        } else if (value === 'NO') {
            color = isRisk ? '#16a34a' : '#dc2626';
            symbol = '✖ NO';
        }

        return `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #eee; page-break-inside: avoid;">
                <p style="font-size: 11px; margin: 0; padding-right: 10px;">${label}</p>
                <p style="font-size: 11px; font-weight: bold; margin: 0; color: ${color};">${symbol}</p>
            </div>
        `;
    };

    const sectionTitle = (title: string) => `
        <h3 style="font-size: 14px; font-weight: bold; color: #1A4A8D; border-bottom: 2px solid #e0e0e0; padding-bottom: 4px; margin-top: 20px; margin-bottom: 10px; page-break-after: avoid;">${title}</h3>
    `;

    let statusHeader = '';
    if (checklist.status === 'approved') {
        statusHeader = `
            <div style="background-color: #dcfce7; color: #166534; border: 1px solid #86efac; padding: 1rem; border-radius: 8px; text-align: center; margin: 1rem 0;">
                <h2 style="margin: 0; font-size: 20px; font-weight: bold;">✅ APROBADO</h2>
                <p style="margin: 4px 0 0; font-size: 12px;">Aprobado por ${checklist.approvedBy} el ${checklist.approvedAt?.toDate ? format(checklist.approvedAt.toDate(), 'dd/MM/yyyy HH:mm', { locale: es }) : ''}</p>
            </div>`;
    } else if (checklist.status === 'rejected') {
        statusHeader = `
            <div style="background-color: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; padding: 1rem; border-radius: 8px; text-align: center; margin: 1rem 0;">
                <h2 style="margin: 0; font-size: 20px; font-weight: bold;">❌ RECHAZADO</h2>
                <p style="margin: 4px 0 0; font-size: 12px;">Motivo: ${checklist.rejectionReason}</p>
            </div>`;
    }
    
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Comprobante de Checklist - ${checklist.id}</title>
        <style>
            @media print {
              body { 
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
              }
              @page {
                size: A4;
                margin: 20mm;
              }
            }
            body { font-family: Arial, sans-serif; color: #333; }
        </style>
    </head>
    <body>
        <div style="width: 100%; max-width: 800px; margin: auto;">
            <header style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #ccc; padding-bottom: 1rem; margin-bottom: 1rem;">
                <div>
                    <h1 style="color: #1A4A8D; margin: 0; font-size: 24px; font-weight: bold;">Checklist Pre-Operacional</h1>
                    <p style="margin: 4px 0 0; font-size: 14px; color: #555;">ID: ${checklist.id}</p>
                </div>
                <img src="${minabusLogoUrl}" alt="Integrabus Logo" style="width: 150px; height: auto; object-fit: contain;" />
            </header>
            
            ${statusHeader}

            ${sectionTitle("Información General")}
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; padding: 1rem; background-color: #f9fafb; border-radius: 8px;">
                ${detailItem("Conductor", checklist.driverName)}
                ${detailItem("RUT Conductor", checklist.driverRut)}
                ${detailItem("Fecha de Envío", checklist.createdAt?.toDate ? format(checklist.createdAt.toDate(), "dd/MM/yyyy HH:mm", { locale: es }) : 'N/A')}
                ${detailItem("Vehículo", checklist.vehicleBusNumber)}
                ${detailItem("Patente", checklist.vehicleLicensePlate)}
                ${detailItem("Cliente", checklist.contract)}
                ${detailItem("Kilometraje", checklist.mileage + ' km')}
                ${detailItem("Combustible", checklist.fuelLevel)}
                ${detailItem("AdBlue", checklist.adblueLevel)}
                ${detailItem("Fecha Última Mantención", formatDate(checklist.lastMaintenanceDate))}
            </div>
            
            ${sectionTitle("Pruebas de Alcohol y Drogas")}
            ${checkItem("1.- ¿Realizó la prueba de alcohol y drogas al llegar a base de MINABUS?", checklist.baseAlcoholTest)}
            ${checklist.baseAlcoholTest === 'SI' ? detailItem("Resultado Test Base", checklist.baseAlcoholTestResult) : ''}
            ${checkItem("2.- ¿Realizó el test de alcohol incorporado en el bus o minibus?", checklist.busAlcoholTest)}
            ${checklist.busAlcoholTest === 'SI' ? detailItem("Resultado Test Bus", checklist.busAlcoholTestResult) : ''}

            ${sectionTitle("A. Documentación e Información General")}
            ${checkItem("1- Permiso de Circulación", checklist.circulationPermit)}
            ${checkItem("2- Seguro Obligatorio", checklist.mandatoryInsurance)}
            ${checkItem("3- Revisión Técnica", checklist.technicalRevision)}
            ${checkItem("4- Cartón de Recorrido", checklist.routeCard)}
            ${checkItem("5- Registro de Inscripción", checklist.registration)}

            ${sectionTitle("B. Accesorios de Seguridad")}
            ${checkItem("8- Cinturón de Seguridad Conductor ¿Buen Estado?", checklist.driverSeatbelt)}
            ${checkItem("9- Cinturones de Seguridad de Pasajeros ¿Buen Estado?", checklist.passengerSeatbelts)}
            ${checkItem("10- Tacógrafo ¿Buen Estado?", checklist.tachograph)}
            ${checkItem("11- Tercer Ojo (Somnolencia) ¿Buen Estado?", checklist.drowsinessDetector)}
            ${checkItem("12- Dispositivo Alcoholímetro ¿Buen Estado?", checklist.alcoholmeter)}
            ${checkItem("13- Asientos Anclados ¿Buen Estado?", checklist.anchoredSeats)}
            ${checkItem("14- Extintor Manual ¿Buen Estado y Presente?", checklist.fireExtinguisher)}
            ${checkItem("15- Apoya Brazos ¿Buen Estado?", checklist.armrests)}
            ${checkItem("16- Asiento del Conductor ¿Adecuadas Condiciones?", checklist.driverSeatCondition)}

            ${sectionTitle("C. Sistema Eléctrico")}
            ${checkItem("17- ¿Luces e Intermitentes Delanteros Buen Estado?", checklist.frontLights)}
            ${checkItem("18- ¿Luces e Intermitentes Traseros Buen Estado?", checklist.rearLights)}
            ${checkItem("19- ¿Alarma de Retroceso Buen Estado?", checklist.reverseAlarm)}
            ${checkItem("20- ¿Cámara de Retroceso Buen Estado?", checklist.reverseCamera)}
            ${checkItem("21- ¿Luces Interiores Pasillos Buen Estado?", checklist.interiorLights)}

            ${sectionTitle("D. Sistema Mecánico")}
            ${checkItem("22- Dirección (Juego) ¿Buen Estado?", checklist.steering)}
            ${checkItem("23- Limpia Parabrisas ¿Buen Estado?", checklist.windshieldWipers)}
            ${checkItem("24- Frenos (Eficiencia) ¿Buen Estado?", checklist.brakes)}
            ${checkItem("25- Neumáticos ¿Están en buen estado?", checklist.tiresGoodCondition)}
            ${checkItem("26- Rueda de Repuesto", checklist.spareTire)}

            ${sectionTitle("E. Estructura")}
            ${checkItem("27- Parabrisas (¿Obstruye visión?) ¿Buen Estado?", checklist.windshield)}
            ${checkItem("28- ¿Puertas y Cabina Buen Estado?", checklist.doorsAndCabin)}

            ${sectionTitle("F. Check Fatiga y Somnolencia")}
            ${checkItem("1- ¿Me encuentro en condiciones óptimas para conducir?", checklist.fitToDrive)}
            ${checkItem("2- ¿He ingerido algún fármaco que me impide la conducción?", checklist.medication, true)}
            ${checkItem("3- ¿Puedo conducir ya que no he consumido alcohol?", checklist.noAlcohol)}
            ${checkItem("4- ¿Tengo claro a quién informar en caso de presentar síntomas?", checklist.knowsWhoToInform)}
            ${checkItem("5- ¿He descansado mínimo 8 horas?", checklist.rested8Hours)}
            
            ${checklist.observations ? `
                ${sectionTitle("Observaciones Generales")}
                <p style="font-size: 11px; border: 1px solid #eee; padding: 10px; border-radius: 4px; white-space: pre-wrap;">${checklist.observations}</p>
            ` : ''}

            <footer style="margin-top: 40px; padding-top: 16px; border-top: 1px solid #ccc; text-align: center; font-size: 10pt; color: #888;">
                <p>Comprobante generado digitalmente. IntegraBus | Sistema creado por MinaBus.</p>
            </footer>
        </div>
    </body>
    </html>
  `;
}
