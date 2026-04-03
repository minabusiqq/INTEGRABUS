import { db } from "@/firebase"; // VERIFICA QUE ESTA RUTA SEA LA DEL PASO 1
import { collection, doc, addDoc, updateDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { sanitizeForFirestore } from "./firestoreSanitizer";

export const safeUpdateDoc = async (collectionName: string, docId: string, data: any) => {
  try {
    if (!db) throw new Error("CRÍTICO: La base de datos (db) no está inicializada.");
    if (!docId) throw new Error("CRÍTICO: No se recibió un ID de documento.");

    const sanitizedData = sanitizeForFirestore(data);
    
    // Forzamos que la data sea un objeto plano de JS
    const finalData = JSON.parse(JSON.stringify(sanitizedData));

    const docRef = doc(db, collectionName, docId);
    
    // Usamos setDoc con merge para mayor seguridad en actualizaciones
    return await setDoc(docRef, {
      ...finalData,
      updatedAt: serverTimestamp()
    }, { merge: true });

  } catch (error: any) {
    console.error("ERROR DENTRO DE SAFE_UPDATE:", error);
    throw error;
  }
};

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