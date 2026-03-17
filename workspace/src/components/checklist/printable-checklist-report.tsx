'use client';

import React, { forwardRef } from 'react';
import type { Checklist } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PrintableChecklistReportProps {
  checklist: Checklist;
}

const DetailItem = ({ label, value }: { label: string; value?: string | number | null; }) => (
    <div style={{ pageBreakInside: 'avoid' }}>
        <p style={{ fontSize: '9px', color: '#666', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</p>
        <p style={{ fontSize: '11px', fontWeight: 'bold', margin: 0 }}>{value || 'N/A'}</p>
    </div>
);

const CheckItem = ({ label, value }: { label: string; value: 'SI' | 'NO' | undefined }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #eee', pageBreakInside: 'avoid' }}>
        <p style={{ fontSize: '11px', margin: 0, paddingRight: '10px' }}>{label}</p>
        <p style={{ fontSize: '11px', fontWeight: 'bold', margin: 0, color: value === 'SI' ? '#16a34a' : '#dc2626' }}>
            {value === 'SI' ? '✔ SI' : value === 'NO' ? '✖ NO' : 'N/A'}
        </p>
    </div>
);

const SectionTitle = ({ title }: { title: string }) => (
     <h3 style={{ fontSize: '14px', fontWeight: 'bold', color: '#1A4A8D', borderBottom: '1px solid #ddd', paddingBottom: '4px', marginTop: '20px', marginBottom: '10px', pageBreakAfter: 'avoid' }}>{title}</h3>
);

export const PrintableChecklistReport = forwardRef<HTMLDivElement, PrintableChecklistReportProps>(({ checklist }, ref) => {
    const logoUrl = "https://firebasestorage.googleapis.com/v0/b/studio-3475394313-e6353.firebasestorage.app/o/logos%2Flogo.png%2Fuploads%2F1765464845541-iup1qsu406h.png?alt=media&token=0806f882-5450-4492-be9f-d333f3f05ade";

    const allItems = [
      { label: "1- Permiso de Circulación", value: checklist.circulationPermit, category: "Documentación" },
      { label: "2- Seguro Obligatorio", value: checklist.mandatoryInsurance, category: "Documentación" },
      { label: "3- Revisión Técnica", value: checklist.technicalRevision, category: "Documentación" },
      { label: "4- Cartón de Recorrido", value: checklist.routeCard, category: "Documentación" },
      { label: "5- Registro de Inscripción", value: checklist.registration, category: "Documentación" },
      
      { label: "8- Cinturón de Seguridad Conductor ¿Buen Estado?", value: checklist.driverSeatbelt, category: "Seguridad" },
      { label: "9- Cinturones de Seguridad de Pasajeros ¿Buen Estado?", value: checklist.passengerSeatbelts, category: "Seguridad" },
      { label: "10- Tacógrafo ¿Buen Estado?", value: checklist.tachograph, category: "Seguridad" },
      { label: "11- Tercer Ojo (Somnolencia) ¿Buen Estado?", value: checklist.drowsinessDetector, category: "Seguridad" },
      { label: "12- Dispositivo Alcoholímetro ¿Buen Estado?", value: checklist.alcoholmeter, category: "Seguridad" },
      { label: "13- Asientos Anclados ¿Buen Estado?", value: checklist.anchoredSeats, category: "Seguridad" },
      { label: "14- Extintor Manual ¿Buen Estado y Presente?", value: checklist.fireExtinguisher, category: "Seguridad" },
      { label: "15- Apoya Brazos ¿Buen Estado?", value: checklist.armrests, category: "Seguridad" },
      { label: "16- Asiento del Conductor ¿Adecuadas Condiciones?", value: checklist.driverSeatCondition, category: "Seguridad" },
      
      { label: "17- ¿Luces e Intermitentes Delanteros Buen Estado?", value: checklist.frontLights, category: "Sistema Eléctrico" },
      { label: "18- ¿Luces e Intermitentes Traseros Buen Estado?", value: checklist.rearLights, category: "Sistema Eléctrico" },
      { label: "19- ¿Alarma de Retroceso Buen Estado?", value: checklist.reverseAlarm, category: "Sistema Eléctrico" },
      { label: "20- ¿Cámara de Retroceso Buen Estado?", value: checklist.reverseCamera, category: "Sistema Eléctrico" },
      { label: "21- ¿Luces Interiores Pasillos Buen Estado?", value: checklist.interiorLights, category: "Sistema Eléctrico" },
      
      { label: "22- Dirección (Juego) ¿Buen Estado?", value: checklist.steering, category: "Sistema Mecánico" },
      { label: "23- Limpia Parabrisas ¿Buen Estado?", value: checklist.windshieldWipers, category: "Sistema Mecánico" },
      { label: "24- Frenos (Eficiencia) ¿Buen Estado?", value: checklist.brakes, category: "Sistema Mecánico" },
      { label: "25- Neumáticos ¿Están en buen estado?", value: checklist.tiresGoodCondition, category: "Sistema Mecánico" },
      { label: "26- Rueda de Repuesto", value: checklist.spareTire, category: "Sistema Mecánico" },
      
      { label: "27- Parabrisas (¿Obstruye visión?) ¿Buen Estado?", value: checklist.windshield, category: "Estructura" },
      { label: "28- ¿Puertas y Cabina Buen Estado?", value: checklist.doorsAndCabin, category: "Estructura" },
      
      { label: "1- ¿Me encuentro en condiciones óptimas para conducir?", value: checklist.fitToDrive, category: "Fatiga y Somnolencia" },
      { label: "2- ¿He ingerido algún fármaco que me impide la conducción?", value: checklist.medication, category: "Fatiga y Somnolencia" },
      { label: "3- ¿Puedo conducir ya que no he consumido alcohol?", value: checklist.noAlcohol, category: "Fatiga y Somnolencia" },
      { label: "4- ¿Tengo claro a quién informar en caso de presentar síntomas?", value: checklist.knowsWhoToInform, category: "Fatiga y Somnolencia" },
      { label: "5- ¿He descansado mínimo 8 horas?", value: checklist.rested8Hours, category: "Fatiga y Somnolencia" },
      
      { label: "1.- ¿Realizó la prueba de alcohol y drogas al llegar a base de MINABUS?", value: checklist.baseAlcoholTest, category: "Pruebas de Alcohol" },
      ...(checklist.baseAlcoholTest === 'SI' ? [{ label: "Resultado Test Base", value: checklist.baseAlcoholTestResult, category: "Pruebas de Alcohol" }] : []),
      { label: "2.- ¿Realizó el test de alcohol incorporado en el bus o minibus?", value: checklist.busAlcoholTest, category: "Pruebas de Alcohol" },
      ...(checklist.busAlcoholTest === 'SI' ? [{ label: "Resultado Test Bus", value: checklist.busAlcoholTestResult, category: "Pruebas de Alcohol" }] : []),
  ];


    return (
        <div ref={ref} style={{ fontFamily: 'Arial, sans-serif', color: '#333', padding: '40px', background: 'white' }}>
            <style type="text/css" media="print">
              {`
                @page { 
                  size: A4 portrait;
                  margin: 20mm;
                }
                body { 
                  -webkit-print-color-adjust: exact;
                  color-adjust: exact;
                }
              `}
            </style>
            
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #ccc', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                    <h1 style={{ color: '#1A4A8D', margin: 0, fontSize: '24px', fontWeight: 'bold' }}>Checklist Pre-Operacional</h1>
                    <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#555' }}>ID: {checklist.id}</p>
                </div>
                 <img src={logoUrl} alt="Integrabus Logo" style={{ width: '150px', height: 'auto', objectFit: 'contain' }} />
            </header>

             {checklist.status === 'approved' && (
                <div style={{ backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #86efac', padding: '1rem', borderRadius: '8px', textAlign: 'center', margin: '1rem 0' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>✅ APROBADO</h2>
                    <p style={{ margin: '4px 0 0', fontSize: '12px' }}>Aprobado por {checklist.approvedBy} el {checklist.approvedAt?.toDate ? format(checklist.approvedAt.toDate(), 'dd/MM/yyyy HH:mm', { locale: es }) : ''}</p>
                </div>
            )}
             {checklist.status === 'rejected' && (
                <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5', padding: '1rem', borderRadius: '8px', textAlign: 'center', margin: '1rem 0' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>❌ RECHAZADO</h2>
                    <p style={{ margin: '4px 0 0', fontSize: '12px' }}>Motivo: {checklist.rejectionReason}</p>
                </div>
            )}

            <SectionTitle title="Información General" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <DetailItem label="Conductor" value={checklist.driverName} />
                <DetailItem label="RUT Conductor" value={checklist.driverRut} />
                <DetailItem label="Fecha de Envío" value={checklist.createdAt?.toDate ? format(checklist.createdAt.toDate(), "dd/MM/yyyy HH:mm", { locale: es }) : 'N/A'} />
                <DetailItem label="Vehículo" value={checklist.vehicleBusNumber} />
                <DetailItem label="Patente" value={checklist.vehicleLicensePlate} />
                <DetailItem label="Cliente" value={checklist.contract} />
                <DetailItem label="Kilometraje" value={checklist.mileage + ' km'} />
                <DetailItem label="Combustible" value={checklist.fuelLevel} />
                <DetailItem label="AdBlue" value={checklist.adblueLevel} />
            </div>

            <SectionTitle title="Detalle de Inspección" />
            {allItems.map(item => <CheckItem key={item.label} label={item.label} value={item.value as 'SI' | 'NO'} />)}
            
            {checklist.observations && (
                <>
                    <SectionTitle title="Observaciones Generales" />
                    <p style={{ fontSize: '11px', border: '1px solid #eee', padding: '10px', borderRadius: '4px', whiteSpace: 'pre-wrap' }}>{checklist.observations}</p>
                </>
            )}
             {checklist.passengerSeatbeltsObservation && (
                <>
                    <SectionTitle title="Observación Cinturones de Pasajeros" />
                    <p style={{ fontSize: '11px', border: '1px solid #eee', padding: '10px', borderRadius: '4px' }}>{checklist.passengerSeatbeltsObservation}</p>
                </>
            )}
             {checklist.tiresObservation && (
                <>
                    <SectionTitle title="Observación Neumáticos" />
                    <p style={{ fontSize: '11px', border: '1px solid #eee', padding: '10px', borderRadius: '4px' }}>{checklist.tiresObservation}</p>
                </>
            )}

             <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'space-around', fontSize: '12px' }}>
                <div style={{ textAlign: 'center' }}>
                    <p style={{ borderTop: '1px solid #333', paddingTop: '8px', width: '200px', margin: '40px auto 0' }}>Firma Conductor</p>
                    <p>{checklist.driverName}</p>
                </div>
                 {checklist.status === 'approved' && (
                     <div style={{ textAlign: 'center' }}>
                        <p style={{ borderTop: '1px solid #333', paddingTop: '8px', width: '200px', margin: '40px auto 0' }}>Firma Supervisor</p>
                        <p>{checklist.approvedBy}</p>
                    </div>
                )}
            </div>

            <footer style={{ position: 'fixed', bottom: '10mm', left: '20mm', right: '20mm', paddingTop: '10px', textAlign: 'center', fontSize: '10px', color: '#888' }}>
                <p>IntegraBus | Sistema creado por MinaBus Todos los derechos reservados 2025@</p>
            </footer>
        </div>
    );
});

PrintableChecklistReport.displayName = 'PrintableChecklistReport';
