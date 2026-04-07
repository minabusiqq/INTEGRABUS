import { db } from "@/lib/firebase"; 
import { collection, doc, addDoc, serverTimestamp, setDoc, deleteDoc as fbDeleteDoc } from "firebase/firestore";
import { sanitizeForFirestore } from "./firestoreSanitizer";

/**
 * 🔒 WRAPPER DE SEGURIDAD PARA ACTUALIZACIONES
 * Sincroniza el ID como string y purifica los datos antes de tocar Firestore.
 */
export const safeUpdateDoc = async (collectionName: string, docId: string, data: any) => {
  try {
    if (!db) throw new Error("CRÍTICO: La base de datos (db) no está inicializada.");
    if (!docId) throw new Error("CRÍTICO: No se recibió un ID de documento.");

    const sanitizedData = sanitizeForFirestore(data);
    
    // Filtramos para asegurar un objeto plano antes del merge
    const finalData = JSON.parse(JSON.stringify(sanitizedData));

    const docRef = doc(db, collectionName, String(docId));
    
    // setDoc con merge es más robusto que updateDoc para garantizar la creación si no existe
    return await setDoc(docRef, {
      ...finalData,
      updatedAt: serverTimestamp()
    }, { merge: true });

  } catch (error: any) {
    console.error("ERROR DENTRO DE SAFE_UPDATE:", error);
    throw error;
  }
};

/**
 * 🔒 WRAPPER DE SEGURIDAD PARA CREACIONES
 * Purifica los datos y asegura la inicialización de la DB.
 */
export const safeAddDoc = async (collectionName: string, data: any) => {
  try {
    if (!db) throw new Error("CRÍTICO: La base de datos (db) no está inicializada.");
    
    const sanitizedData = sanitizeForFirestore(data);
    const finalData = JSON.parse(JSON.stringify(sanitizedData));
    
    const colRef = collection(db, collectionName);
    return await addDoc(colRef, {
      ...finalData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error: any) {
    console.error("ERROR DENTRO DE SAFE_ADD:", error);
    throw error;
  }
};

/**
 * 🔒 WRAPPER DE SEGURIDAD PARA ELIMINACIONES
 */
export const safeDeleteDoc = async (collectionName: string, docId: string) => {
  try {
    if (!db) throw new Error("CRÍTICO: La base de datos (db) no está inicializada.");
    const docRef = doc(db, collectionName, String(docId));
    return await fbDeleteDoc(docRef);
  } catch (error: any) {
    console.error("ERROR DENTRO DE SAFE_DELETE:", error);
    throw error;
  }
};
