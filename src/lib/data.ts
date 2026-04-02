'use client';

import { doc } from 'firebase/firestore';
import { safeSetDoc, safeUpdateDoc } from './firestoreSafe';
import { uploadFile } from './storage';
import { sanitizeFirestoreData } from './firestoreSanitizer';

/**
 * 🔒 GESTIÓN DE VEHÍCULOS BLINDADA
 */
export async function addVehicle(
  db: any,
  storage: any,
  vehicleId: string,
  vehicleData: any,
  photoFile: File | null
): Promise<string> {
  const docId = String(vehicleId);
  
  try {
    let photoUrl = vehicleData.photoUrl || null;
    if (photoFile) {
      photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, 'photo');
    }
    
    const payload = sanitizeFirestoreData({
      ...vehicleData,
      id: docId,
      year: Number(vehicleData.year),
      photoUrl: photoUrl,
      updatedAt: new Date()
    });

    await safeSetDoc('vehicles', docId, payload);
    return docId;
  } catch(e: any) {
    throw e;
  }
}

export async function updateVehicle(
  db: any,
  storage: any,
  id: string,
  newData: any,
  photoFile: File | null
) {
  const docId = String(id);
  
  try {
    const dataToUpdate: any = { ...newData };

    if (photoFile) {
        dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, "photo");
    }
    
    const payload = sanitizeFirestoreData(dataToUpdate);
    return await safeUpdateDoc('vehicles', docId, payload);
  } catch (e: any) {
    throw e;
  }
}
