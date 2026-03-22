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
 * Sanitizador de datos para conductores.
 * Fuerza strings y limpia incompatibilidades para evitar errores de tipo en el SDK.
 */
function sanitizeDriverData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        
        // REGLA: Los campos de texto y fechas siempre deben ser Strings
        if (value !== undefined && value !== null) {
            if (key === 'fullName' || key === 'rut' || key === 'nationality') {
                clean[key] = String(value).toUpperCase();
            } else if (key === 'birthDate') {
                // Aseguramos que la fecha sea un String limpio (sin ISO completo si no es necesario)
                const dateStr = String(value);
                clean[key] = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
            } else if (Array.isArray(value)) {
                clean[key] = value;
            } else {
                clean[key] = String(value);
            }
        } else {
            clean[key] = "";
        }
    });
    return clean;
}

export async function addDriver(db: Firestore, formData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no conectada.");
  
  const colRef = collection(db, "drivers");
  const newDocRef = doc(colRef);
  const docId = String(newDocRef.id);
  
  const dataToSave = sanitizeDriverData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  // Forzar ID como string para evitar el error indexOf interno del SDK
  await setDoc(doc(db, "drivers", docId), dataToSave, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Base de datos no conectada.");
  
  const docId = String(id);
  if (!docId || docId === "[object Object]") {
      throw new Error("ID de conductor inválido detectado.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeDriverData({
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
        console.error("Error al recuperar conductores:", error);
        return [];
    }
}

/**
 * DESCARGA EN MASA (.ZIP)
 * Genera un archivo ZIP con todos los documentos del conductor.
 */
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
        throw new Error("No hay documentos digitales cargados para este conductor.");
    }

    await Promise.all(fetchPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `EXPEDIENTE_DIGITAL_${String(driver.fullName).replace(/\s+/g, '_')}.zip`);
}

async function addFileToZip(zip: JSZip, url: string, label: string) {
    try {
        const response = await fetch(url);
        if (!response.ok) return;
        const blob = await response.blob();
        const extension = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
        zip.file(`${label}.${extension}`, blob);
    } catch (e) {
        console.warn(`Error al descargar archivo ${label}:`, e);
    }
}
