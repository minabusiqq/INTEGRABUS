'use client';

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { format } from 'date-fns';

/**
 * SERVICIO PROFESIONAL DE EXPORTACIÓN DE AUDITORÍA
 * Genera un archivo .xlsx con metadatos y vínculos a documentos en Storage.
 */
export function exportDatabaseToExcel(drivers: any[]) {
  if (!drivers || drivers.length === 0) return;

  const data = drivers.map(d => {
    // Helper para unir arrays de URLs
    const joinUrls = (urls: any) => Array.isArray(urls) ? urls.join(' | ') : (urls || 'SIN ARCHIVO');

    return {
      'ID SISTEMA': String(d.id),
      'NOMBRE COMPLETO': String(d.fullName || '').toUpperCase(),
      'RUT': String(d.rut || '').toUpperCase(),
      'ESTADO': d.status || 'N/A',
      'EMAIL': d.email || 'N/A',
      'TELÉFONO': d.phone || 'N/A',
      'DIRECCIÓN': d.address || 'N/A',
      'FECHA NACIMIENTO': d.birthDate || 'N/A',
      'NACIONALIDAD': d.nationality || 'N/A',
      'SEXO': d.sex || 'N/A',
      
      // VÍNCULOS DE DOCUMENTACIÓN (EXPEDIENTE DIGITAL)
      'LINK FOTO PERFIL': d.photoUrl || 'PENDIENTE',
      'LINK CÉDULA IDENTIDAD': d.cedulaIdentidadUrl || 'PENDIENTE',
      'LINK LICENCIA CONDUCIR': d.licenciaConducirUrl || 'PENDIENTE',
      'LINK HOJA DE VIDA': d.hojaDeVidaConductorUrl || 'PENDIENTE',
      'LINK ANTECEDENTES': d.certificadoAntecedentesPenalesUrl || 'PENDIENTE',
      'LINK CURRÍCULUM': d.cvUrl || 'PENDIENTE',
      'LINK CONTRATO': d.contratoTrabajoUrl || 'PENDIENTE',
      
      // EXÁMENES Y ACREDITACIONES
      'LINK EXAMEN PREOCUPACIONAL': d.informeEvaluacionPreocupacionalUrl || 'PENDIENTE',
      'LINK EXAMEN DROGAS': d.resultadoExamenDrogasUrl || 'PENDIENTE',
      'LINK PSICOSENSOTÉCNICO': d.psicosensotecnicoUrl || 'PENDIENTE',
      'LINK EXAMEN GRAN ALTURA': d.informeEvaluacionPreocupacionalGranAlturaUrl || 'PENDIENTE',
      'LINK EVAL. PSICOLABORAL': d.informeEvaluacionPsicolaboralUrl || 'PENDIENTE',
      'LINK ACREDITACION TECK': d.acreditacionTeckUrl || 'PENDIENTE',
      'LINK ACREDITACION COLLAHUASI': d.acreditacionCollahuasiUrl || 'PENDIENTE',
      'LINK ACREDITACION QB': d.acreditacionQuebradaBlancaUrl || 'PENDIENTE',
      
      // CURSOS Y OTROS (ARRAYS)
      'CURSOS MUTUAL': joinUrls(d.cursosMutualUrls),
      'CURSOS CMDIC': joinUrls(d.cursosCmdicUrls),
      'CURSOS TECK': joinUrls(d.cursosTeckUrls),
      'LICENCIAS INTERNAS': joinUrls(d.licenciasInternasUrls),
      'CERTIFICACIONES': joinUrls(d.certificacionesUrls),
      'OTROS DOCUMENTOS': joinUrls(d.otrosDocumentosUrls),
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Ajustar ancho de columnas para legibilidad
  const wscols = [
    {wch: 20}, {wch: 40}, {wch: 15}, {wch: 20}, {wch: 25}, {wch: 15}, 
    {wch: 40}, {wch: 15}, {wch: 15}, {wch: 15}, {wch: 50}, {wch: 50},
    {wch: 50}, {wch: 50}, {wch: 50}, {wch: 50}, {wch: 50}
  ];
  worksheet['!cols'] = wscols;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "EXPEDIENTE_CONDUCTORES");

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const finalBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  const fileName = `RESPALDO_TOTAL_CONDUCTORES_${format(new Date(), 'dd-MM-yyyy_HHmm')}.xlsx`;
  saveAs(finalBlob, fileName);
}
