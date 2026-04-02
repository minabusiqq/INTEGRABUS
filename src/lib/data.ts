'use client';

import { doc } from 'firebase/firestore';
import { safeSetDoc, safeUpdateDoc } from './firestoreSafe';
import { uploadFile } from './storage';
import { sanitizeFirestoreData } from './firestoreSanitizer';
import { ensureStringId } from './firestoreId';

/**
 * 🔒 GESTIÓN DE VEHÍCULOS BLINDADA - V2.0
 */
export async function addVehicle(
  db: any,
  storage: any,
  vehicleId: any,
  vehicleData: any,
  photoFile: File | null
): Promise<string> {
  // Blindaje de ID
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

    await safeSetDoc('vehicles', docId, payload);
    return docId;
  } catch(e: any) {
    console.error("Error en addVehicle:", e);
    throw e;
  }
}

export async function updateVehicle(
  db: any,
  storage: any,
  id: any,
  newData: any,
  photoFile: File | null
) {
  // Blindaje de ID
  const docId = ensureStringId(id);
  
  try {
    const dataToUpdate: any = { ...newData };

    if (photoFile) {
        dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, "photo");
    }
    
    const payload = sanitizeFirestoreData(dataToUpdate);
    return await safeUpdateDoc('vehicles', docId, payload);
  } catch (e: any) {
    console.error("Error en updateVehicle:", e);
    throw e;
  }
}
