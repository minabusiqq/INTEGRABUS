'use client';

import {
  doc,
  updateDoc,
  Firestore,
  setDoc,
} from 'firebase/firestore';
import { safeId } from '@/lib/firestore-id';
import type { Vehicle } from './types';
import { vehicleFormSchema } from './schemas';
import type { z } from 'zod';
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
  const docId = safeId(vehicleId);
  const newVehicleRef = doc(db, 'vehicles', docId);
  
  try {
    let photoUrl: string | null = null;
    if (photoFile) {
      photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, 'photo');
    }
    
    const dataToSave: Partial<Vehicle> = {
      ...vehicleData,
      id: docId,
      year: Number(vehicleData.year),
      photoUrl: photoUrl,
      maintenanceUrls: [],
      additionalInsuranceUrls: [],
      otherDocumentsUrls: [],
    };

    await setDoc(newVehicleRef, dataToSave);
    return docId;

  } catch(e: any) {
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
  const docId = safeId(id);
  const vehicleDocRef = doc(db, 'vehicles', docId);
  
  try {
    const dataToUpdate: { [key: string]: any } = { ...newData };

    if (photoFile) {
        dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `vehicles/${docId}/profile`, "photo");
    }
    
    Object.keys(dataToUpdate).forEach(key => {
        if (dataToUpdate[key] === undefined) {
          delete dataToUpdate[key];
        }
    });

    await updateDoc(vehicleDocRef, dataToUpdate);
  
  } catch (e: any) {
    throw e;
  }
}
