'use client';

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  Firestore,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

/**
 * Sanitizador Maestro de Datos.
 * Asegura que todos los campos sean Strings válidos antes de tocar el SDK.
 */
function sanitizePayload(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (value === undefined || value === null) {
            clean[key] = "";
        } else if (Array.isArray(value)) {
            clean[key] = value;
        } else if (typeof value === 'object' && value.seconds === undefined) {
            // Prevenir el paso de objetos accidentales
            clean[key] = String(value);
        } else {
            clean[key] = value; // Permitir Timestamps y Primitivos
        }
    });
    return clean;
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Database not connected.");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizePayload({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  // REGLA DE ORO: ID forzado como String
  const finalRef = doc(db, "drivers", docId);
  await setDoc(finalRef, dataToSave, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Database not connected.");
  
  const docId = String(id);
  const driverRef = doc(db, "drivers", docId);
  
  const dataToUpdate = sanitizePayload({
    ...formData,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(driverRef, dataToUpdate);
}

export async function fetchAllDrivers(db: Firestore) {
    if (!db) return [];
    try {
        const snapshot = await getDocs(query(collection(db, "drivers"), orderBy("fullName")));
        return snapshot.docs.map(doc => ({
            ...doc.data(),
            id: String(doc.id)
        }));
    } catch (error) {
        console.error("Fetch drivers error:", error);
        return [];
    }
}

export async function downloadAllDriverDocsZip(driver: any) {
    const zip = new JSZip();
    const docFields = [
        { key: 'photoUrl', label: 'FOTO_PERFIL' },
        { key: 'cedulaIdentidadUrl', label: 'CEDULA' },
        { key: 'licenciaConducirUrl', label: 'LICENCIA' },
        { key: 'hojaDeVidaConductorUrl', label: 'HOJA_VIDA' },
        { key: 'certificadoAntecedentesPenalesUrl', label: 'ANTECEDENTES' },
        { key: 'cvUrl', label: 'CURRICULUM' },
        { key: 'contratoTrabajoUrl', label: 'CONTRATO' },
        { key: 'previsionUrl', label: 'PREVISION' },
        { key: 'informeEvaluacionPreocupacionalUrl', label: 'EXAMEN_OCUPACIONAL' },
        { key: 'resultadoExamenDrogasUrl', label: 'EXAMEN_DROGAS' },
        { key: 'psicosensotecnicoUrl', label: 'PSICOSENSOTECNICO' },
        { key: 'informeEvaluacionPreocupacionalGranAlturaUrl', label: 'EXAMEN_ALTURA' },
        { key: 'informeEvaluacionPsicolaboralUrl', label: 'EVAL_PSICOLABORAL' },
        { key: 'acreditacionTeckUrl', label: 'ACRED_TECK' },
        { key: 'acreditacionCollahuasiUrl', label: 'ACRED_COLLAHUASI' },
        { key: 'acreditacionQuebradaBlancaUrl', label: 'ACRED_QB' },
        { key: 'cursosMutualUrls', label: 'CURSO_MUTUAL' },
        { key: 'cursosCmdicUrls', label: 'CURSO_CMDIC' },
        { key: 'cursosTeckUrls', label: 'CURSO_TECK' },
        { key: 'licenciasInternasUrls', label: 'LIC_INTERNA' },
        { key: 'certificacionesUrls', label: 'CERTIFICACION' },
        { key: 'otrosDocumentosUrls', label: 'OTRO_DOC' }
    ];

    const fetchPromises: Promise<void>[] = [];

    docFields.forEach(field => {
        const val = driver[field.key];
        if (typeof val === 'string' && val.startsWith('http')) {
            fetchPromises.push(addFileToZip(zip, val, field.label));
        } else if (Array.isArray(val)) {
            val.forEach((url, idx) => {
                if (typeof url === 'string' && url.startsWith('http')) {
                    fetchPromises.push(addFileToZip(zip, url, `${field.label}_${idx + 1}`));
                }
            });
        }
    });

    if (fetchPromises.length === 0) {
        throw new Error("No hay documentos disponibles.");
    }

    await Promise.all(fetchPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `EXPEDIENTE_${String(driver.fullName).replace(/\s+/g, '_')}.zip`);
}

async function addFileToZip(zip: JSZip, url: string, label: string) {
    try {
        const response = await fetch(url);
        if (!response.ok) return;
        const blob = await response.blob();
        const extension = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
        zip.file(`${label}.${extension}`, blob);
    } catch (e) {
        console.warn(`File download failed: ${label}`);
    }
}
