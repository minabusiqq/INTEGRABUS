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
 * Single authoritative function for all uploads.
 * Compatible with Firebase Studio (no CORS / no fetch).
 */
export async function uploadFile(
  storage: FirebaseStorage,
  file: File,
  path: string,
  fileNameHint: string = 'file'
): Promise<string> {

  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 9);
  const fileExtension = file.name.split('.').pop()?.toLowerCase() || 'bin';

  const finalFileName = `${fileNameHint}-${timestamp}-${randomId}.${fileExtension}`;
  const fullPath = `${path}/${finalFileName}`;

  const storageRef = ref(storage, fullPath);

  try {
    // ⬅️ USO DIRECTO DEL SDK (CLAVE PARA EVITAR CORS)
    await uploadBytes(storageRef, file, {
      contentType: file.type,
    });

    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;

  } catch (error: any) {
    console.error('=== ERROR DE FIREBASE STORAGE ===');
    console.error('Path:', fullPath);
    console.error('Code:', error?.code);
    console.error('Message:', error?.message);

    // Error estructurado (no rompe flujo)
    const permissionError = new FirestorePermissionError({
      path: fullPath,
      operation: 'write',
      requestResourceData: {
        fileName: file.name,
        size: file.size,
        contentType: file.type,
      },
    });

    errorEmitter.emit('permission-error', permissionError);

    if (error?.code === 'storage/unauthorized') {
      throw new Error(
        `Permisos insuficientes en Storage para subir archivos en '${path}'.`
      );
    }

    if (error?.code === 'storage/object-not-found') {
      throw new Error(
        `Bucket de Firebase mal configurado. Revisa 'storageBucket' en Firebase config.`
      );
    }

    throw new Error(
      `Error al subir archivo: ${error?.message || 'Error desconocido'}`
    );
  }
}
