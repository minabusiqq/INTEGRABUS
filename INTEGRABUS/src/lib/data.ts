'use client';

import {
  doc,
  updateDoc,
  Firestore,
  setDoc,
} from 'firebase/firestore';
import type { Vehicle } from './types';
import { vehicleFormSchema } from './schemas';
import type { z } from 'zod';
import { errorEmitter } from '@/firebase';
import { FirestorePermissionError } from '@/firebase/errors';
import { uploadFile } from './storage';
import type { FirebaseStorage } from 'firebase/storage';

type VehicleData = z.infer<typeof vehicleFormSchema>;

export async function addVehicle(
  db: Firestore,
  storage: FirebaseStorage,
  vehicleId: string,
  vehicleData: VehicleData,
  photoFile: File | null
): Promise<string> {
  const newVehicleRef = doc(db, 'vehicles', vehicleId);
  
  try {
    let photoUrl: string | null = null;
    if (photoFile) {
      photoUrl = await uploadFile(storage, photoFile, `vehicles/${vehicleId}/profile`, 'photo');
    }
    
    // Initialize arrays for multiple documents
    const dataToSave: Partial<Vehicle> = {
      ...vehicleData,
      id: vehicleId,
      year: Number(vehicleData.year),
      photoUrl: photoUrl,
      maintenanceUrls: [],
      additionalInsuranceUrls: [],
      otherDocumentsUrls: [],
    };

    await setDoc(newVehicleRef, dataToSave);
    return vehicleId;

  } catch(e: any) {
    console.error(`[data.ts:addVehicle] Error:`, e);
    const permissionError = new FirestorePermissionError({
      path: `vehicles/${vehicleId}`,
      operation: 'create',
      requestResourceData: vehicleData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function updateVehicle(
  db: Firestore,
  storage: FirebaseStorage,
  id: string,
  newData: Partial<VehicleData>,
  photoFile: File | null
) {
  const vehicleDocRef = doc(db, 'vehicles', id);
  
  try {
    const dataToUpdate: { [key: string]: any } = { ...newData };

    if (photoFile) {
        dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `vehicles/${id}/profile`, "photo");
    }
    
    Object.keys(dataToUpdate).forEach(key => {
        if (dataToUpdate[key] === undefined) {
          delete dataToUpdate[key];
        }
    });

    await updateDoc(vehicleDocRef, dataToUpdate);
  
  } catch (e: any) {
    console.error(`[data.ts:updateVehicle] Error:`, e);
    const permissionError = new FirestorePermissionError({
        path: `vehicles/${id}`,
        operation: 'update',
        requestResourceData: newData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
