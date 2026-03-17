import {
  doc,
  setDoc,
  updateDoc,
  Firestore,
} from 'firebase/firestore';
import type { Driver } from './types';
import { errorEmitter } from '@/firebase';
import { FirestorePermissionError } from '@/firebase/errors';
import { uploadFile } from './storage';
import type { FirebaseStorage } from 'firebase/storage';

export async function addDriver(
  db: Firestore,
  storage: FirebaseStorage,
  driverId: string,
  driverData: Omit<Driver, 'id' | 'photoUrl' | 'documentationUrl' | 'additionalDocumentationUrl'>,
  photoFile: File | null,
  docFile: File | null,
  additionalDocFile: File | null,
): Promise<string> {
  const newDriverRef = doc(db, 'drivers', driverId);
  try {
    let finalData: Partial<Driver> = { ...driverData, id: driverId };

    if (photoFile) {
      finalData.photoUrl = await uploadFile(storage, photoFile, `drivers/${driverId}/photo`);
    }
    if (docFile) {
      finalData.documentationUrl = await uploadFile(storage, docFile, `drivers/${driverId}/documents`);
    }
    if (additionalDocFile) {
      finalData.additionalDocumentationUrl = await uploadFile(storage, additionalDocFile, `drivers/${driverId}/additional_documents`);
    }

    const dataToSave = Object.fromEntries(
        Object.entries(finalData).filter(([_, v]) => v !== undefined && v !== null)
    );

    await setDoc(newDriverRef, dataToSave);
    return driverId;
  } catch (e: any) {
    console.error(`[drivers.ts:addDriver] Critical error:`, e);
    const permissionError = new FirestorePermissionError({
        path: `drivers/${driverId}`,
        operation: 'create',
        requestResourceData: driverData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}

export async function updateDriver(
    db: Firestore,
    storage: FirebaseStorage,
    id: string,
    driverData: Partial<Omit<Driver, 'id'>>,
    photoFile: File | null,
    docFile: File | null,
    additionalDocFile: File | null,
) {
    const driverDocRef = doc(db, 'drivers', id);
    try {
        let dataToUpdate: Partial<Driver> = { ...driverData };

        if (photoFile) {
            dataToUpdate.photoUrl = await uploadFile(storage, photoFile, `drivers/${id}/photo`);
        }
        if (docFile) {
            dataToUpdate.documentationUrl = await uploadFile(storage, docFile, `drivers/${id}/documents`);
        }
        if (additionalDocFile) {
            dataToUpdate.additionalDocumentationUrl = await uploadFile(storage, additionalDocFile, `drivers/${id}/additional_documents`);
        }

        const finalDataToUpdate = Object.fromEntries(
            Object.entries(dataToUpdate).filter(([_, v]) => v !== undefined)
        );
        await updateDoc(driverDocRef, finalDataToUpdate);
    } catch(e: any) {
         console.error(`[drivers.ts:updateDriver] Critical error during update:`, e);
         throw new Error(`Error al actualizar el conductor: ${e.message}`);
    }
}
