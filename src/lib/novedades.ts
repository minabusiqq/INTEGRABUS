
'use client';

import {
  collection,
  doc,
  writeBatch,
  Timestamp,
  Firestore,
  addDoc,
  deleteDoc,
  setDoc,
  getDocs,
} from 'firebase/firestore';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

/**
 * Agrega una novedad blindando IDs y sanitizando datos.
 */
export async function addNovedad(db: Firestore, novedadData: any): Promise<string> {
  const collectionRef = collection(db, 'novedades');
  const cleanedData = Object.fromEntries(
    Object.entries(novedadData).filter(([_, v]) => v !== undefined && v !== null)
  );

  const dataToSave = {
    ...cleanedData,
    createdAt: Timestamp.now(),
    investigationDocs: [],
    planDeAccionDocs: [],
  };

  const docRef = await addDoc(collectionRef, dataToSave);
  const docId = String(docRef.id);
  
  const historyRef = doc(collection(db, `novedades/${docId}/history`));
  await setDoc(historyRef, {
      timestamp: Timestamp.now(),
      status: novedadData.status || 'alerta_roja',
      user: String(novedadData.createdBy || "Sistema"),
      notes: "Caso creado.",
  });
  return docId;
}

export async function updateNovedad(db: Firestore, id: any, updateData: Partial<any>, userId: string, historyNotes: string): Promise<void> {
  const novedadId = String(id);
  const novedadRef = doc(db, 'novedades', novedadId);
  const historyRef = doc(collection(db, `novedades/${novedadId}/history`));
  const batch = writeBatch(db);
  
  const cleanedUpdate = Object.fromEntries(
    Object.entries(updateData).filter(([_, v]) => v !== undefined && v !== null)
  );

  batch.update(novedadRef, cleanedUpdate);
  batch.set(historyRef, {
    timestamp: Timestamp.now(),
    status: updateData.status || 'investigacion',
    user: String(userId),
    notes: String(historyNotes),
  });
  await batch.commit();
}

export async function deleteNovedad(db: Firestore, id: any): Promise<void> {
  const novedadId = String(id);
  await deleteDoc(doc(db, 'novedades', novedadId));
}

/**
 * DESCARGA MASIVA DE NOVEDADES EN MASA (.ZIP)
 * Recolecta todos los documentos adjuntos de todas las novedades.
 */
export async function downloadAllNovedadesZip(db: Firestore) {
    const zip = new JSZip();
    const snapshot = await getDocs(collection(db, "novedades"));
    const fetchPromises: Promise<void>[] = [];

    for (const docSnap of snapshot.docs) {
        const n = docSnap.data();
        const nId = String(docSnap.id).substring(0, 6);
        const bus = String(n.vehicleBusNumber || "SIN_BUS");
        const folderName = `${n.type === 'incidente' ? 'INC' : 'PANA'}_${nId}_${bus}`;
        const folder = zip.folder(folderName);

        if (!folder) continue;

        // Adjuntos de Investigación
        if (Array.isArray(n.investigationDocs)) {
            n.investigationDocs.forEach((url: string, i: number) => {
                if (url.startsWith('http')) fetchPromises.push(addFileToZipFolder(folder, url, `INVESTIGACION_${i+1}`));
            });
        }
        // Adjuntos de Plan de Acción
        if (Array.isArray(n.planDeAccionDocs)) {
            n.planDeAccionDocs.forEach((url: string, i: number) => {
                if (url.startsWith('http')) fetchPromises.push(addFileToZipFolder(folder, url, `PLAN_ACCION_${i+1}`));
            });
        }
        // Informe de Taller
        if (typeof n.informeTallerDocUrl === 'string' && n.informeTallerDocUrl.startsWith('http')) {
            fetchPromises.push(addFileToZipFolder(folder, n.informeTallerDocUrl, `INFORME_TALLER`));
        }
    }

    if (fetchPromises.length === 0) throw new Error("No existen archivos adjuntos en las novedades para descargar.");

    await Promise.all(fetchPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `AUDITORIA_NOVEDADES_MINABUS_${Date.now()}.zip`);
}

async function addFileToZipFolder(folder: JSZip, url: string, label: string) {
    try {
        const response = await fetch(url);
        if (!response.ok) return;
        const blob = await response.blob();
        const extension = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
        folder.file(`${label}.${extension}`, blob);
    } catch (e) {
        console.warn(`Error al incluir archivo ${label}:`, e);
    }
}
