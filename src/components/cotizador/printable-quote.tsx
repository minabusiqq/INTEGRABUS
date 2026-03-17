'use client';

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
  descVehiculoBus?: string;
  descVehiculoMinibus?: string;
  fechaInicio?: string;
  consideraciones?: string;
  totalGeneral?: number;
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

    return `
      <div style="page-break-inside: avoid; margin-bottom: 30px;">
        <h3 style="color: #1E3A8A; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px; margin-top: 20px;">${servicio.nombreServicio || 'Servicio sin nombre'} ${servicio.turno ? `(${servicio.turno})` : ''}</h3>
        <h4 style="font-size: 14px; margin-top: 15px; margin-bottom: 5px;">1. Recorridos a considerar:</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 15px;">
          <thead><tr style="background-color: #f2f2f2;"><th style="border: 1px solid #ddd; padding: 8px;">Día</th><th style="border: 1px solid #ddd; padding: 8px;">Horario</th><th style="border: 1px solid #ddd; padding: 8px;">Origen</th><th style="border: 1px solid #ddd; padding: 8px;">Destino</th><th style="border: 1px solid #ddd; padding: 8px;">Comentarios</th></tr></thead>
          <tbody>${recorridosHTML}</tbody>
        </table>
        <h4 style="font-size: 14px; margin-top: 10px; margin-bottom: 5px;">2. Oferta Económica:</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
          <thead><tr style="background-color: #f2f2f2;"><th style="border: 1px solid #ddd; padding: 8px;">Equipo</th><th style="border: 1px solid #ddd; padding: 8px;">Servicio</th><th style="border: 1px solid #ddd; padding: 8px;">Unidad</th><th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Tarifa (CLP)</th></tr></thead>
          <tbody>${ofertasHTML}</tbody>
        </table>
      </div>
    `;
  }).join('');
  
  const vehiculosHTML = `
    ${(data.tipoVehiculo === 'bus' || data.tipoVehiculo === 'ambos') && data.descVehiculoBus ? `
        <div style="margin-bottom: 15px; padding: 10px; border: 1px solid #eee; background: #fafafa; border-radius: 4px;">
            <p style="white-space: pre-wrap; font-size: 12px; margin: 0;">${data.descVehiculoBus}</p>
        </div>
    ` : ''}
    ${(data.tipoVehiculo === 'minibus' || data.tipoVehiculo === 'ambos') && data.descVehiculoMinibus ? `
        <div style="margin-top: 10px; padding: 10px; border: 1px solid #eee; background: #fafafa; border-radius: 4px;">
            <p style="white-space: pre-wrap; font-size: 12px; margin: 0;">${data.descVehiculoMinibus}</p>
        </div>
    ` : ''}
  `;
  
  const consideracionesHTML = data.consideraciones ? `
    <div style="white-space: pre-wrap; font-size: 12px; margin-top: 10px; line-height: 1.5;">${data.consideraciones}</div>
  ` : '<p style="font-size: 12px; color: #999;">Sin consideraciones adicionales.</p>';

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Cotización N° ${data.folio}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; margin: 0; padding: 0; }
        .container { width: 800px; margin: 40px auto; padding: 20px; border: 1px solid #eee; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
        .header img { max-width: 180px; }
        .folio { text-align: right; }
        .folio h2 { color: #cc0000; font-size: 18px; margin: 0; }
        .folio p { margin: 5px 0 0; font-size: 12px; color: #666; }
        .cliente { margin-bottom: 25px; font-size: 13px; }
        .cliente p { margin: 2px 0; }
        h3 { color: #1E3A8A; margin-top: 30px; font-size: 18px; }
        h4 { color: #1E3A8A; }
        .total-box { background-color: #1E3A8A; color: white; padding: 15px; border-radius: 5px; text-align: right; margin-top: 30px; font-size: 20px; font-weight: bold; }
        .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #777; border-top: 1px solid #eee; padding-top: 20px; }
        @media print {
            body { -webkit-print-color-adjust: exact; color-adjust: exact; }
            .container { border: none; margin: 0; width: 100%; }
            @page { size: A4; margin: 15mm; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="${minabusLogoUrl}" alt="Minabus Logo" />
          <div class="folio">
            <h2>Ref: Cotización Servicio de Transporte. N: ${data.folio}</h2>
            <p>Fecha de emisión: ${data.fecha}</p>
          </div>
        </div>

        <div class="cliente">
          <p><strong>Sr.(a):</strong> ${data.nombreContacto || '---'}</p>
          <p>${data.razonSocial || '---'}</p>
          <p>${data.rutCliente || '---'}</p>
          <p style="margin-top: 10px; font-weight: bold;">Presente</p>
        </div>

        <p style="font-size: 13px;">De nuestra consideración,</p>
        <p style="font-size: 13px;">Por medio de la presente y de acuerdo a lo solicitado, hemos preparado la siguiente cotización:</p>
        
        ${serviciosHTML}
        
        ${data.totalGeneral ? `
            <div class="total-box">
                MONTO TOTAL GENERAL (CLP): $${data.totalGeneral.toLocaleString('es-CL')}
            </div>
        ` : ''}

        <h3 style="font-size: 16px; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px;">3. Tipo de Vehículo ofertado</h3>
        ${vehiculosHTML}
        
        <p style="margin-top: 20px; font-size: 12px;">Las razón social que entrega estos servicios son:</p>
        <p style="font-size: 12px;"><strong>Minabus Spa.</strong><br>RUT: 99.517.630-0<br>Giro: Servicio de transporte de pasajeros privado.</p>
        
        <h3 style="font-size: 16px; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px;">Detalles y Consideraciones</h3>
        <p style="font-size: 12px;"><strong>Fecha tentativa de inicio:</strong> ${data.fechaInicio || 'No especificado'}</p>
        ${consideracionesHTML}

        <h3 style="font-size: 16px; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px;">4. Seguros</h3>
        <div style="font-size: 11px; text-align: justify; color: #555;">
          <p>Nuestra propuesta incluye los siguientes seguros: SOAP (Seguro Obligatorio de Accidentes Personales), Seguro de Asiento de Pasajero (Cobertura UF 1.000 por muerte/invalidez), Seguro Responsabilidad Civil Vehicular (Cobertura UF 5.750 por evento) y Seguro de Vida para Conductor (Cobertura UF 600).</p>
        </div>

        <div class="footer">
          <p>A la espera de una favorable acogida, saluda atte.</p>
          <p><strong>Departamento de Estudios</strong><br>Minabus</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
