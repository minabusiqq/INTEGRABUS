
'use client';

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { format } from 'date-fns';

/**
 * SERVICIO PROFESIONAL DE EXPORTACIÓN DE AUDITORÍA
 * Genera un archivo .xlsx con metadatos y vínculos a documentos en Storage.
 */
export function exportDatabaseToExcel(drivers: any[]) {
  if (!drivers || !Array.isArray(drivers) || drivers.length === 0) {
    console.error("Exportación abortada: No hay datos.");
    return;
  }

  try {
    const data = drivers.map(d => {
      // Helper para normalizar strings y evitar crashes
      const s = (val: any) => {
          if (val === null || val === undefined) return "";
          if (typeof val === 'object') {
              if (val.seconds) return format(new Date(val.seconds * 1000), 'dd/MM/yyyy HH:mm');
              return JSON.stringify(val);
          }
          return String(val);
      };
      
      const joinUrls = (urls: any) => Array.isArray(urls) ? urls.join(' | ') : s(urls);

      return {
        'ID SISTEMA': s(d.id),
        'NOMBRE COMPLETO': s(d.fullName).toUpperCase(),
        'RUT': s(d.rut).toUpperCase(),
        'ESTADO': s(d.status),
        'EMAIL': s(d.email),
        'TELÉFONO': s(d.phone),
        'DIRECCIÓN': s(d.address),
        'FECHA NACIMIENTO': s(d.birthDate),
        'NACIONALIDAD': s(d.nationality),
        'SEXO': s(d.sex),
        
        // VÍNCULOS DE DOCUMENTACIÓN (EXPEDIENTE DIGITAL)
        'LINK FOTO PERFIL': s(d.photoUrl),
        'LINK CÉDULA IDENTIDAD': s(d.cedulaIdentidadUrl),
        'LINK LICENCIA CONDUCIR': s(d.licenciaConducirUrl),
        'LINK HOJA DE VIDA': s(d.hojaDeVidaConductorUrl),
        'LINK ANTECEDENTES': s(d.certificadoAntecedentesPenalesUrl),
        'LINK CURRÍCULUM': s(d.cvUrl),
        'LINK CONTRATO': s(d.contratoTrabajoUrl),
        'LINK PREVISIÓN': s(d.previsionUrl),
        
        // EXÁMENES Y ACREDITACIONES
        'LINK EXAMEN PREOCUPACIONAL': s(d.informeEvaluacionPreocupacionalUrl),
        'LINK EXAMEN DROGAS': s(d.resultadoExamenDrogasUrl),
        'LINK PSICOSENSOTÉCNICO': s(d.psicosensotecnicoUrl),
        'LINK EXAMEN GRAN ALTURA': s(d.informeEvaluacionPreocupacionalGranAlturaUrl),
        'LINK EVAL. PSICOLABORAL': s(d.informeEvaluacionPsicolaboralUrl),
        'LINK ACREDITACION TECK': s(d.acreditacionTeckUrl),
        'LINK ACREDITACION COLLAHUASI': s(d.acreditacionCollahuasiUrl),
        'LINK ACREDITACION QB': s(d.acreditacionQuebradaBlancaUrl),
        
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
    
    // Configuración estética de columnas
    const wscols = [
      {wch: 25}, {wch: 40}, {wch: 15}, {wch: 20}, {wch: 30}, {wch: 15}, 
      {wch: 40}, {wch: 15}, {wch: 15}, {wch: 15}, {wch: 60}, {wch: 60},
      {wch: 60}, {wch: 60}, {wch: 60}, {wch: 60}, {wch: 60}
    ];
    worksheet['!cols'] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "EXPEDIENTE_DIGITAL");

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const finalBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    const fileName = `RESPALDO_INTEGRABUS_CONDUCTORES_${format(new Date(), 'dd-MM-yyyy_HHmm')}.xlsx`;
    saveAs(finalBlob, fileName);
    
  } catch (error) {
    console.error("Error crítico en generador de Excel:", error);
    throw new Error("Fallo interno al procesar el archivo Excel.");
  }
}
