import { db } from "@/firebase"; // ASEGÚRATE QUE ESTA RUTA ES DONDE EXPORTAS 'db'
import { collection, doc, addDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { sanitizeForFirestore } from "./firestoreSanitizer";

export const safeAddDoc = async (collectionName: string, data: any) => {
  // PROTECCIÓN CRÍTICA: Verificar que la base de datos existe
  if (!db) {
    throw new Error("CONEXIÓN NO DISPONIBLE: El objeto 'db' es undefined. Revisa la configuración de Firebase.");
  }

  const sanitizedData = sanitizeForFirestore(data);
  const dataWithTimestamp = {
    ...sanitizedData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // Usamos db directamente aquí
  const colRef = collection(db, collectionName);
  return await addDoc(colRef, dataWithTimestamp);
};

export const safeUpdateDoc = async (collectionName: string, docId: string, data: any) => {
  if (!db) {
    throw new Error("CONEXIÓN NO DISPONIBLE: El objeto 'db' es undefined.");
  }
  if (!docId) throw new Error("ID de documento no proporcionado.");

  const sanitizedData = sanitizeForFirestore(data);
  const dataWithTimestamp = {
    ...sanitizedData,
    updatedAt: serverTimestamp(),
  };

  // REFERENCIA DIRECTA AL DOCUMENTO
  const docRef = doc(db, collectionName, docId);
  return await updateDoc(docRef, dataWithTimestamp);
};