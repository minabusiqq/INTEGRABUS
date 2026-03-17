'use client';

import {
  ref,
  uploadBytes,
  getDownloadURL,
  FirebaseStorage,
} from 'firebase/storage';

/**
 * Uploads a file to Firebase Storage and returns its public URL.
 * @param storage The FirebaseStorage instance.
 * @param file The file to upload.
 * @param path The path in storage to upload to (e.g., 'vehicles/images').
 * @returns A promise that resolves with the public download URL of the file.
 */
export async function uploadFile(
  storage: FirebaseStorage,
  file: File,
  path: string
): Promise<string> {
  try {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop() || '';
    
    // Construct a more unique file path to avoid overwrites
    const newPath = `${path}/uploads/${timestamp}-${randomId}.${fileExtension}`;
    
    const storageRef = ref(storage, newPath);
    
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    
    return downloadURL;
    
  } catch (error: any) {
    console.error('=== ERROR DE STORAGE ===');
    console.error('Código:', error?.code);
    console.error('Mensaje:', error?.message);
    console.error('Error completo:', error);
    
    if (error?.code === 'storage/unauthorized') {
      throw new Error(`Error de permisos en Storage. Asegúrate de que las reglas de seguridad permitan la escritura para usuarios autenticados ('allow write: if request.auth != null;').`);
    } else if (error?.code === 'storage/unknown') {
        throw new Error(`Error desconocido de Storage. Verifica que la configuración 'storageBucket' en tu firebaseConfig sea correcta.`);
    }
    
    throw new Error(`Error al subir el archivo: ${error?.message || 'Error desconocido'}`);
  }
}
