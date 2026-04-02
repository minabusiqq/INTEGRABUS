'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  collection,
  Firestore
} from 'firebase/firestore';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

/**
 * 🔒 LÓGICA DE PERSISTENCIA MAESTRA V10.0
 * Forzado absoluto de tipos para evitar el error 'indexOf' en producción.
 */

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("Base de datos no disponible.");

  // Forzamos ID como String puro
  const rawRut = String(driverData.rut || "");
  const docId = String(rawRut.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || Date.now());
  
  // Usamos referencia explícita
  const driverRef = doc(db, "drivers", docId);
  
  const payload = {
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: String(driverData.birthDate || ""),
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    createdAt: serverTimestamp(),
    licenses: Array.isArray(driverData.licenses) ? driverData.licenses : [],
  };

  await setDoc(driverRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id);
  const driverRef = doc(db, "drivers", docId);
  return await updateDoc(driverRef, data);
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id);
  return await deleteDoc(doc(db, "drivers", docId));
}

/**
 * Descarga masiva de documentos en ZIP.
 */
export async function downloadAllDriverDocsZip(driver: any) {
    const zip = new JSZip();
    const folder = zip.folder(`EXPEDIENTE_${driver.fullName.replace(/\s+/g, '_')}`);
    
    const docFields = [
        'photoUrl', 'cedulaIdentidadUrl', 'licenciaConducirUrl', 'hojaDeVidaConductorUrl',
        'certificadoAntecedentesPenalesUrl', 'cvUrl', 'contratoTrabajoUrl', 'previsionUrl',
        'acreditacionTeckUrl', 'acreditacionCollahuasiUrl', 'acreditacionQuebradaBlancaUrl'
    ];

    const arrayFields = ['cursosMutualUrls', 'cursosCmdicUrls', 'cursosTeckUrls', 'licenciasInternasUrls', 'certificacionesUrls', 'otrosDocumentosUrls'];

    const downloadPromises = [];

    // Descarga archivos individuales
    for (const field of docFields) {
        const url = driver[field];
        if (url && typeof url === 'string') {
            downloadPromises.push(
                fetch(url)
                    .then(res => res.blob())
                    .then(blob => {
                        const ext = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
                        folder?.file(`${field}.${ext}`, blob);
                    })
                    .catch(err => console.error(`Error descargando ${field}:`, err))
            );
        }
    }

    // Descarga arrays de archivos
    for (const field of arrayFields) {
        const urls = driver[field];
        if (Array.isArray(urls)) {
            urls.forEach((url, i) => {
                downloadPromises.push(
                    fetch(url)
                        .then(res => res.blob())
                        .then(blob => {
                            const ext = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
                            folder?.file(`${field}_${i+1}.${ext}`, blob);
                        })
                        .catch(err => console.error(`Error descargando ${field}[${i}]:`, err))
                );
            });
        }
    }

    await Promise.all(downloadPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `EXPEDIENTE_${driver.rut}.zip`);
}
