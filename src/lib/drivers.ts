'use client';

import { ensureStringId, safeId } from './firestoreId';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

/**
 * 🔒 CRUD DE CONDUCTORES BLINDADO
 */
export async function addDriver(dbInstance: any, driverData: any): Promise<string> {
  const payload = {
    ...driverData,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return ensureStringId(docRef.id);
}

export async function updateDriver(dbInstance: any, id: any, data: any) {
  const safeDocId = ensureStringId(id);
  const payload = {
    ...data,
    updatedAt: new Date()
  };
  
  return await safeUpdateDoc("drivers", safeDocId, payload);
}

export async function deleteDriver(dbInstance: any, id: any) {
  const safeDocId = ensureStringId(id);
  const docRef = doc(db, "drivers", safeId(safeDocId));
  return await deleteDoc(docRef);
}

/**
 * Descarga masiva de documentos en ZIP.
 */
export async function downloadAllDriverDocsZip(driver: any) {
    const JSZip = (await import('jszip')).default;
    const { saveAs } = await import('file-saver');
    
    const zip = new JSZip();
    const folderName = `${String(driver.fullName || 'CONDUCTOR').replace(/\s+/g, '_')}_EXPEDIENTE`;
    const folder = zip.folder(folderName);
    
    const docFields = [
        'photoUrl', 'cedulaIdentidadUrl', 'licenciaConducirUrl', 'cvUrl', 
        'hojaDeVidaConductorUrl', 'certificadoAntecedentesPenalesUrl',
        'informeEvaluacionPreocupacionalUrl', 'resultadoExamenDrogasUrl',
        'psicosensotecnicoUrl', 'informeEvaluacionPreocupacionalGranAlturaUrl',
        'informeEvaluacionPsicolaboralUrl', 'acreditacionTeckUrl',
        'acreditacionCollahuasiUrl', 'acreditacionQuebradaBlancaUrl'
    ];

    const arrayFields = [
        'cursosMutualUrls', 'cursosCmdicUrls', 'cursosTeckUrls', 
        'licenciasInternasUrls', 'certificacionesUrls', 'otrosDocumentosUrls'
    ];

    const downloadPromises: Promise<void>[] = [];

    const addFileToZip = async (url: string, name: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            folder?.file(name, blob);
        } catch (e) {
            console.error(`Error al descargar ${name}:`, e);
        }
    };

    docFields.forEach(field => {
        const url = driver[field];
        if (url && typeof url === 'string') {
            const ext = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
            downloadPromises.push(addFileToZip(url, `${field}.${ext}`));
        }
    });

    arrayFields.forEach(field => {
        const urls = driver[field];
        if (Array.isArray(urls)) {
            urls.forEach((url, idx) => {
                if (url && typeof url === 'string') {
                    const ext = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
                    downloadPromises.push(addFileToZip(url, `${field}_${idx + 1}.${ext}`));
                }
            });
        }
    });

    await Promise.all(downloadPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${folderName}.zip`);
}
