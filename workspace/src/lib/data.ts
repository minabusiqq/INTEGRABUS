import {
  doc,
  updateDoc,
  deleteDoc,
  Firestore,
  setDoc,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Vehicle } from './types';
import { uploadFile } from './storage';
import type { FirebaseStorage } from 'firebase/storage';

export async function addVehicle(
  db: Firestore,
  storage: FirebaseStorage,
  vehicleId: string,
  vehicleData: Omit<Vehicle, 'id'>,
  imageFile: File | null,
  pdfFile: File | null
): Promise<string> {
  const newVehicleRef = doc(db, 'vehicles', vehicleId);
  try {
    let photoUrl = null;
    if (imageFile) {
      photoUrl = await uploadFile(storage, imageFile, `vehicles/${vehicleId}/photo`);
    }
    
    let documentationUrl = null;
    if (pdfFile) {
        documentationUrl = await uploadFile(storage, pdfFile, `vehicles/${vehicleId}/documentation`);
    }

    const dataToSave: Vehicle = {
        ...vehicleData,
        id: vehicleId,
        photoUrl,
        documentationUrl,
    };
    
    const finalData = Object.fromEntries(
        Object.entries(dataToSave).filter(([_, v]) => v !== undefined)
    );

    await setDoc(newVehicleRef, finalData);
    return vehicleId;
  } catch (e: any) {
     console.error(`[data.ts:addVehicle] Critical error saving document:`, e);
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
  vehicleData: Partial<Omit<Vehicle, 'id'>>,
  imageFile?: File | null,
  pdfFile?: File | null,
) {
    try {
        let photoUrl = vehicleData.photoUrl;
        let documentationUrl = vehicleData.documentationUrl;
        
        if (imageFile) {
          photoUrl = await uploadFile(storage, imageFile, `vehicles/${id}/photo`);
        }
        
        if (pdfFile) {
          documentationUrl = await uploadFile(storage, pdfFile, `vehicles/${id}/documentation`);
        }
        
        const updateData = {
          ...vehicleData,
          photoUrl,
          documentationUrl,
        };
        
        const vehicleDocRef = doc(db, 'vehicles', id);
        
        const finalDataToUpdate = Object.fromEntries(
            Object.entries(updateData).filter(([_, v]) => v !== undefined)
        );

        await updateDoc(vehicleDocRef, finalDataToUpdate);
    
  } catch (e: any) {
      console.error('Error actualizando vehículo:', e);
      throw new Error(`Error actualizando vehículo: ${e.message}`);
  }
}

export async function deleteVehicle(db: Firestore, id: string) {
    const vehicleDoc = doc(db, 'vehicles', id);
    try {
      await deleteDoc(vehicleDoc);
    } catch (e) {
      const permissionError = new FirestorePermissionError({
        path: `vehicles/${id}`,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
      throw e;
    }
}
