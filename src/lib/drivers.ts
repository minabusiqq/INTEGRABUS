'use client';

/**
 * 🔒 MOTOR DE CONDUCTORES V100.0 - BLINDAJE TOTAL
 * REGLA DE ORO: ID forzado a String puro para eliminar error indexOf.
 * Sincronización con base de datos (default).
 */
import { doc, setDoc, serverTimestamp, Firestore, updateDoc, deleteDoc, collection } from 'firebase/firestore';

/**
 * Limpia los datos para asegurar que no viajen objetos complejos a Firestore.
 */
function sanitize(data: any) {
  return JSON.parse(JSON.stringify(data));
}

export async function addDriver(db: Firestore, driverData: any): Promise<string> {
  if (!db) throw new Error("DATABASE_NOT_READY");
  
  // 1. Limpieza absoluta del ID (RUT como Texto)
  const rawRut = String(driverData.rut || "").trim();
  const docId = String(rawRut.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().trim());
  
  if (!docId || docId === "" || docId === "undefined") {
      throw new Error("RUT_INVALIDO_PARA_ID");
  }

  // 2. Patrón de acceso por Colección (Evita fallos de parsing de ruta)
  const colRef = collection(db, 'drivers');
  const docRef = doc(colRef, docId);

  const payload = {
    ...sanitize(driverData),
    id: docId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: rawRut.toUpperCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  
  await setDoc(docRef, payload, { merge: true });
  return docId;
}

export async function updateDriver(db: Firestore, id: string, data: any) {
  const docId = String(id).trim();
  const docRef = doc(collection(db, 'drivers'), docId);
  return await updateDoc(docRef, {
    ...sanitize(data),
    updatedAt: serverTimestamp()
  });
}

export async function deleteDriver(db: Firestore, id: string) {
  const docId = String(id).trim();
  return await deleteDoc(doc(collection(db, 'drivers'), docId));
}
