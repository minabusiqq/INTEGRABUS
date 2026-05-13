'use client';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

type Servicio = {
  nombreServicio?: string;
  turno?: string;
  recorridos: { dia?: string; horario?: string; origen?: string; destino?: string; comentarios?: string }[];
  ofertas: { equipo?: string; servicio?: string; unidad?: string; tarifa?: number }[];
};

type FormValues = {
  folio: number;
  fecha: string;
  nombreContacto?: string;
  razonSocial?: string;
  rutCliente?: string;
  servicios: Servicio[];
  tipoVehiculo?: string;
  fechaInicio?: string;
  consideraciones?: string;
  totalGeneral: number;
};

export const generatePrintableQuoteHTML = (data: FormValues, minabusLogoUrl: string) => {
  const serviciosHTML = (data.servicios || []).map(servicio => {
    const recorridosHTML = servicio.recorridos.map(r => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 8px;">${r.dia || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${r.horario || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${r.origen || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${r.destino || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${r.comentarios || ''}</td>
      </tr>
    `).join('');

    const ofertasHTML = servicio.ofertas.map(o => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 8px;">${o.equipo || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${o.servicio || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${o.unidad || ''}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${o.tarifa ? '$' + o.tarifa.toLocaleString('es-CL') : 'A definir'}</td>
      </tr>
    `).join('');
    
    const subtotalServicio = servicio.ofertas.reduce((sum, oferta) => sum + (oferta.tarifa || 0), 0);

    return `
      <div style="page-break-inside: avoid; margin-bottom: 30px;">
        <h3>${servicio.nombreServicio || 'Servicio sin nombre'} ${servicio.turno ? `(${servicio.turno})` : ''}</h3>
        <h4>Recorridos a considerar:</h4>
        <table>
          <thead><tr><th>Día</th><th>Horario</th><th>Origen</th><th>Destino</th><th>Comentarios</th></tr></thead>
          <tbody>${recorridosHTML}</tbody>
        </table>
        <h4 style="margin-top: 20px;">Oferta Económica:</h4>
        <table>
          <thead><tr><th>Equipo</th><th>Servicio</th><th>Unidad</th><th style="text-align: right;">Tarifa (CLP)</th></tr></thead>
          <tbody>${ofertasHTML}</tbody>
        </table>
        ${subtotalServicio > 0 ? `
            <div style="text-align: right; margin-top: 10px; font-size: 14px; background: #f2f2f2; padding: 8px; border-radius: 4px;"><strong>Subtotal: $${subtotalServicio.toLocaleString('es-CL')}</strong></div>
        ` : ''}
      </div>
    `;
  }).join('');
  
  const vehiculosHTML = `
    ${(data.tipoVehiculo === 'bus' || data.tipoVehiculo === 'ambos') ? `
        <p><strong>&bull; Bus año 2025</strong><br>
        Implementado a estándar minero y full estándar Minabus.<br>
        Capacidad 42 pasajeros</p>
    ` : ''}
    ${(data.tipoVehiculo === 'minibus' || data.tipoVehiculo === 'ambos') ? `
        <p style="margin-top: 10px;"><strong>&bull; Minibus año 2025</strong><br>
        Implementado a estándar minero y full estándar Minabus.<br>
        Capacidad 15 pasajeros</p>
    ` : ''}
  `;
  
  const consideracionesHTML = (data.consideraciones || '')
    .split('\n')
    .map(line => `<li>${line.replace(/•/g, '').trim()}</li>`)
    .join('');


  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Cotización N° ${data.folio}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { width: 800px; margin: 40px auto; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
        .header img { max-width: 200px; }
        .folio { text-align: right; }
        .folio h2 { color: #cc0000; font-size: 20px; margin: 0; }
        .cliente { margin-bottom: 20px; }
        h3, h4 { color: #1E3A8A; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px; margin-top: 30px; }
        h4 { font-size: 14px; margin-top: 20px; border-bottom: 1px solid #eee; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #777; }
        ul { padding-left: 20px; list-style-position: outside; margin: 0; }
         @media print {
            body { -webkit-print-color-adjust: exact; color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="${minabusLogoUrl}" alt="Minabus Logo" />
          <div class="folio">
            <h2>Ref: Cotización Servicio de Transporte. N: ${data.folio}</h2>
            <p>Fecha: ${data.fecha}</p>
          </div>
        </div>

        <div class="cliente">
          <p><strong>Sr.(a):</strong> ${data.nombreContacto || ''}</p>
          <p>${data.razonSocial || ''}</p>
          <p>${data.rutCliente || ''}</p>
          <p><strong>Presente</strong></p>
        </div>

        <p>De nuestra consideración,</p>
        <p>Por medio de la presente y de acuerdo a lo solicitado, hemos preparado la siguiente cotización:</p>
        
        ${serviciosHTML}
        
        ${data.totalGeneral > 0 ? `
            <h3 style="background-color: #1E3A8A; color: white; padding: 10px; border-radius: 5px; text-align: right; margin-top: 30px; font-size: 18px;">
            Total General (CLP): $${data.totalGeneral.toLocaleString('es-CL')}
            </h3>
        ` : ''}

        <h3>Tipo de Vehículo ofertado:</h3>
        ${vehiculosHTML}
        
        <p style="margin-top: 20px;">Las razón social que entrega estos servicios son:</p>
        <p><strong>Minabus Spa.</strong><br>RUT: 99.517.630-0<br>Giro: Servicio de transporte de pasajeros privado.</p>
        
        <h3>Detalles y Consideraciones</h3>
        <p><strong>Fecha inicio:</strong> ${data.fechaInicio || 'No especificado'}</p>
        <ul>
          ${consideracionesHTML}
        </ul>

        <h3>4. Seguros</h3>
        <div style="font-size: 12px; text-align: justify;">
          <p>Nuestra propuesta incluye los siguientes seguros:</p>
          <p><strong>a) SOAP:</strong><br/>Seguro Obligatorio de Accidentes Personales, seguro obligatorio que cubre los riesgos de muerte, invalidez y lesiones corporales que sufran las personas como consecuencia de un accidente en el cual ha intervenido el vehículo asegurado. Las coberturas son UF 300 por muerte, UF 300 por incapacidad total, hasta UF 300 por gastos médicos.</p>
          <p><strong>b) SEGURO ASIENTO PASAJERO:</strong><br/>Seguro de Asiento de Pasajero, con una cobertura por muerte o invalidez con un tope de UF 1.000 por cada pasajero. Con cobertura de gastos médicos con un tope de UF 100.</p>
          <p><strong>c) SEGURO RESPONSABILIDAD CIVIL VEHICULOS MOTORIZADOS:</strong><br/>Seguro de Responsabilidad Civil Vehicular, con una cobertura de UF 5.750 por evento para cada Bus, Taxibús y Minibús, nuestra empresa posee este seguro para cada uno de los vehículos que conforman nuestra flota.</p>
          <p><strong>d) SEGURO DE VIDA PARA CONDUCTOR MINABUS:</strong><br/>Seguro de vida para todos nuestros conductores con una cobertura de UF 600 por muerte natural, muerte accidental, desmembramiento e invalidez.</p>
        </div>

        <div class="footer">
          <p>A la espera de una favorable acogida, saluda atte.</p>
          <p><strong>Departamento de estudios</strong><br>Minabus</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
