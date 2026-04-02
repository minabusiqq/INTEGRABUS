'use client';

import { safeSetDoc, safeUpdateDoc, safeDeleteDoc } from './firestoreSafe';
import { uploadFile } from './storage';

/**
 * 🔒 GESTIÓN DE FLOTA BLINDADA V5.0
 */
export async function addVehicle(
  _db: any,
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
    
    const payload = {
      ...vehicleData,
      id: docId,
      year: Number(vehicleData.year || 2025),
      photoUrl: photoUrl,
      updatedAt: new Date()
    };

    await safeSetDoc("vehicles", docId, payload);
    return docId;
  } catch(e: any) {
    console.error("Error en addVehicle:", e);
    throw e;
  }
}

export async function updateVehicle(
  _db: any,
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
    
    return await safeUpdateDoc("vehicles", docId, dataToUpdate);
  } catch (e: any) {
    console.error("Error en updateVehicle:", e);
    throw e;
  }
}

export async function deleteVehicle(_db: any, id: string) {
  return await safeDeleteDoc("vehicles", String(id));
}
