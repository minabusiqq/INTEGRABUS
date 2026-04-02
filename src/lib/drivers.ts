'use client';

import { ensureStringId } from './firestoreId';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';

/**
 * 🔒 MOTOR DE CONDUCTORES V700.0 - BLINDAJE ABSOLUTO
 */
export async function addDriver(db: any, driverData: any): Promise<string> {
  const payload = {
    ...driverData,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return ensureStringId(docRef.id);
}

export async function updateDriver(db: any, id: any, data: any) {
  const safeId = ensureStringId(id);
  const payload = {
    ...data,
    updatedAt: new Date()
  };
  
  return await safeUpdateDoc("drivers", safeId, payload);
}

export async function deleteDriver(db: any, id: any) {
  const { deleteDoc, doc } = await import('firebase/firestore');
  const { db: firebaseDb } = await import('./firebase');
  const safeId = ensureStringId(id);
  return await deleteDoc(doc(firebaseDb, "drivers", safeId));
}

/**
 * Genera un archivo ZIP con todos los documentos del conductor.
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
