'use client';

import { collection, doc } from 'firebase/firestore';
import { db } from './firebase';
import { safeSetDoc, safeUpdateDoc } from './firestoreSafe';
import { uploadFile } from './storage';
import { sanitizeFirestoreData } from './firestoreSanitizer';
import { ensureStringId } from './firestoreId';

/**
 * 🔒 GESTIÓN DE VEHÍCULOS BLINDADA - V3.0
 */
export async function addVehicle(
  _db_unused: any,
  storage: any,
  vehicleId: any,
  vehicleData: any,
  photoFile: File | null
): Promise<string> {
  const docId = ensureStringId(vehicleId);
  
  try {
    let photoUrl = vehicleData.photoUrl || null;
    if (photoFile) {
      photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, 'photo');
    }
    
    const payload = sanitizeFirestoreData({
      ...vehicleData,
      id: docId,
      year: Number(vehicleData.year || 2025),
      photoUrl: photoUrl,
      updatedAt: new Date()
    });

    await safeSetDoc(doc(db, "vehicles", docId), payload);
    return docId;
  } catch(e: any) {
    console.error("Error en addVehicle:", e);
    throw e;
  }
}

export async function updateVehicle(
  _db_unused: any,
  storage: any,
  id: any,
  newData: any,
  photoFile: File | null
) {
  const docId = ensureStringId(id);
  
  try {
    const dataToUpdate: any = { ...newData };

    if (photoFile) {
        dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, "photo");
    }
    
    const payload = sanitizeFirestoreData(dataToUpdate);
    return await safeUpdateDoc(doc(db, "vehicles", docId), payload);
  } catch (e: any) {
    console.error("Error en updateVehicle:", e);
    throw e;
  }
}
