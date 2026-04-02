'use client';

import { doc, Firestore } from 'firebase/firestore';
import { safeId } from '@/lib/firestore-id';
import { safeSetDoc, safeUpdateDoc } from './firestoreSafe';
import { uploadFile } from './storage';
import type { FirebaseStorage } from 'firebase/storage';

export async function addVehicle(
  db: Firestore,
  storage: FirebaseStorage,
  vehicleId: string,
  vehicleData: any,
  photoFile: File | null
): Promise<string> {
  const docId = safeId(vehicleId);
  const newVehicleRef = doc(db, 'vehicles', docId);
  
  try {
    let photoUrl: string | null = null;
    if (photoFile) {
      photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, 'photo');
    }
    
    const dataToSave = {
      ...vehicleData,
      id: docId,
      year: Number(vehicleData.year),
      photoUrl: photoUrl,
      maintenanceUrls: [],
      additionalInsuranceUrls: [],
      otherDocumentsUrls: [],
    };

    await safeSetDoc(newVehicleRef, dataToSave);
    return docId;
  } catch(e: any) {
    throw e;
  }
}

export async function updateVehicle(
  db: Firestore,
  storage: FirebaseStorage,
  id: string,
  newData: any,
  photoFile: File | null
) {
  const docId = safeId(id);
  const vehicleDocRef = doc(db, 'vehicles', docId);
  
  try {
    const dataToUpdate: any = { ...newData };

    if (photoFile) {
        dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, "photo");
    }
    
    return await safeUpdateDoc(vehicleDocRef, dataToUpdate);
  } catch (e: any) {
    throw e;
  }
}
