'use client';

import {
  collection,
  doc,
  writeBatch,
  Timestamp,
  Firestore,
  addDoc,
  deleteDoc,
  updateDoc,
  setDoc,
  getDocs,
  query,
  orderBy
} from 'firebase/firestore';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

/**
 * Agrega una novedad blindando IDs.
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
 * Recolecta TODOS los documentos de TODAS las novedades existentes.
 */
export async function downloadAllNovedadesZip(db: Firestore) {
    const zip = new JSZip();
    const snapshot = await getDocs(collection(db, "novedades"));
    const fetchPromises: Promise<void>[] = [];

    for (const docSnap of snapshot.docs) {
        const n = docSnap.data();
        const nId = String(docSnap.id).substring(0, 6);
        const folderName = `${n.type === 'incidente' ? 'INC' : 'FALLA'}_${nId}_${n.vehicleBusNumber}`;
        const folder = zip.folder(folderName);

        // Investigación
        if (Array.isArray(n.investigationDocs)) {
            n.investigationDocs.forEach((url: string, i: number) => {
                if (url.startsWith('http')) fetchPromises.push(addFileToZipFolder(folder!, url, `INVESTIGACION_${i+1}`));
            });
        }
        // Plan de Acción
        if (Array.isArray(n.planDeAccionDocs)) {
            n.planDeAccionDocs.forEach((url: string, i: number) => {
                if (url.startsWith('http')) fetchPromises.push(addFileToZipFolder(folder!, url, `PLAN_ACCION_${i+1}`));
            });
        }
        // Informe Taller
        if (typeof n.informeTallerDocUrl === 'string' && n.informeTallerDocUrl.startsWith('http')) {
            fetchPromises.push(addFileToZipFolder(folder!, n.informeTallerDocUrl, `INFORME_TALLER`));
        }
    }

    if (fetchPromises.length === 0) throw new Error("No hay documentos en las novedades para descargar.");

    await Promise.all(fetchPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `RESPALDO_TOTAL_NOVEDADES_${Date.now()}.zip`);
}

async function addFileToZipFolder(folder: JSZip, url: string, label: string) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const extension = url.split(/[#?]/)[0].split('.').pop() || 'pdf';
        folder.file(`${label}.${extension}`, blob);
    } catch (e) {
        console.error(`Error al incluir archivo ${label}:`, e);
    }
}
