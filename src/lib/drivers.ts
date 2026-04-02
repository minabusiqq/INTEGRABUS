'use client';

import { Firestore } from 'firebase/firestore';
import { safeAddDoc, safeUpdateDoc } from './firestoreSafe';
import { sanitizeFirestoreData } from './firestoreSanitizer';

/**
 * 🔒 MOTOR DE CONDUCTORES V500.0 - BLINDAJE GLOBAL
 */
export async function addDriver(db: any, driverData: any): Promise<string> {
  const payload = {
    ...driverData,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const docRef = await safeAddDoc("drivers", payload);
  return docRef.id;
}

export async function updateDriver(db: any, id: string, data: any) {
  const payload = {
    ...data,
    updatedAt: new Date()
  };
  
  return await safeUpdateDoc("drivers", id, payload);
}

export async function deleteDriver(db: any, id: string) {
  const { deleteDoc, doc } = await import('firebase/firestore');
  const { db: firebaseDb } = await import('./firebase');
  return await deleteDoc(doc(firebaseDb, "drivers", String(id)));
}

/**
 * Genera un archivo ZIP con todos los documentos del conductor.
 */
export async function downloadAllDriverDocsZip(driver: any) {
    const JSZip = (await import('jszip')).default;
    const { saveAs } = await import('file-saver');
    
    const zip = new JSZip();
    const folder = zip.folder(`${driver.fullName.replace(/\s+/g, '_')}_EXPEDIENTE`);
    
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
                const ext = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
                downloadPromises.push(addFileToZip(url, `${field}_${idx + 1}.${ext}`));
            });
        }
    });

    await Promise.all(downloadPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${driver.fullName.replace(/\s+/g, '_')}_EXPEDIENTE_DIGITAL.zip`);
}
