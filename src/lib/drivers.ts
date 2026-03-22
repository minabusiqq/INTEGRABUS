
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

/**
 * BLINDAJE DE DATOS PARA FIRESTORE
 */
function sanitizeData(obj: any) {
    const clean: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (value !== undefined && value !== null) {
            clean[key] = value;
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
  
  const dataToSave = sanitizeData({
    ...formData,
    id: docId,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, "drivers", docId), dataToSave, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: any, formData: any) {
  if (!db) throw new Error("Base de datos no conectada.");
  
  const docId = String(id);
  if (!docId || docId === "[object Object]") {
      throw new Error("ID de conductor corrupto detectado.");
  }

  const driverRef = doc(db, "drivers", docId);
  const dataToUpdate = sanitizeData({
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
 * DESCARGA MASIVA DE DOCUMENTOS
 * Recolecta todas las URLs de archivos y las descarga individualmente.
 */
export async function downloadAllDriverDocs(driver: any) {
    const docFields = [
        'photoUrl', 'licenciaConducirUrl', 'cedulaIdentidadUrl', 'hojaDeVidaConductorUrl', 
        'certificadoAntecedentesPenalesUrl', 'cvUrl', 'contratoTrabajoUrl', 'previsionUrl',
        'informeEvaluacionPreocupacionalUrl', 'resultadoExamenDrogasUrl', 'psicosensotecnicoUrl',
        'informeEvaluacionPreocupacionalGranAlturaUrl', 'informeEvaluacionPsicolaboralUrl',
        'acreditacionTeckUrl', 'acreditacionCollahuasiUrl', 'acreditacionQuebradaBlancaUrl',
        'cursosMutualUrls', 'cursosCmdicUrls', 'cursosTeckUrls', 'licenciasInternasUrls',
        'certificacionesUrls', 'otrosDocumentosUrls'
    ];

    const urls: string[] = [];
    docFields.forEach(field => {
        const val = driver[field];
        if (typeof val === 'string' && val.startsWith('http')) {
            urls.push(val);
        } else if (Array.isArray(val)) {
            val.forEach(url => {
                if (typeof url === 'string' && url.startsWith('http')) urls.push(url);
            });
        }
    });

    if (urls.length === 0) {
        throw new Error("Este conductor no tiene archivos cargados para descargar.");
    }

    // Descarga secuencial por seguridad del navegador
    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.download = `doc-${i+1}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        // Pequeño retardo para evitar bloqueos del navegador
        await new Promise(resolve => setTimeout(resolve, 500));
    }
}
