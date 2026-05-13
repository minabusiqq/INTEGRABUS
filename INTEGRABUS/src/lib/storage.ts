'use client';

import {
  ref,
  uploadBytes,
  getDownloadURL,
  FirebaseStorage,
} from 'firebase/storage';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Uploads a file to Firebase Storage and returns its public URL.
 * This is the single, authoritative function for all file uploads.
 * It generates a unique filename to prevent overwrites and conflicts.
 * @param storage The FirebaseStorage instance.
 * @param file The file to upload.
 * @param path The base path in storage (e.g., 'drivers/driverId/cursos').
 * @param fileNameHint A hint for the filename, e.g., 'cv' or 'curso'.
 * @returns A promise that resolves with the public download URL of the file.
 */
export async function uploadFile(
  storage: FirebaseStorage,
  file: File,
  path: string,
  fileNameHint: string = 'file'
): Promise<string> {
  const timestamp = Date.now();
  // Simplified unique filename
  const uniqueFileName = `${timestamp}-${file.name}`;
  const fullPath = `${path}/${uniqueFileName}`;
  
  const storageRef = ref(storage, fullPath);

  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;

  } catch (error: any) {
    console.error('=== ERROR DE FIREBASE STORAGE ===');
    console.error('Path de subida:', fullPath);
    console.error('Código:', error?.code);
    console.error('Mensaje:', error?.message);
    
    const permissionError = new FirestorePermissionError({
        path: fullPath,
        operation: 'write', // Representing a file upload as a 'write' operation.
        requestResourceData: {
            fileName: file.name,
            size: file.size,
            contentType: file.type,
        },
    });

    errorEmitter.emit('permission-error', permissionError);

    if (error?.code === 'storage/unauthorized') {
      throw new Error(`Error de permisos en Storage. La subida a '${fullPath}' fue denegada. Verifica que las reglas de seguridad de Storage permitan la escritura.`);
    }
     if (error?.code === 'storage/object-not-found') {
        throw new Error(`Error de configuración del bucket. Asegúrate de que el 'storageBucket' en tu configuración de Firebase sea correcto.`);
    }
    
    throw new Error(`Error al subir el archivo: ${error?.message || 'Error desconocido de Storage.'}`);
  }
}
