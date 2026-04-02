'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';

/**
 * 🔒 SISTEMA DE PERSISTENCIA BLINDADO V7.0
 * Forzado de tipos absoluto y rutas de texto plano para evitar error 'indexOf'.
 */

export async function addDriver(db: any, driverData: any): Promise<string> {
  if (!db) throw new Error("Firestore instance missing");

  // Generamos un ID de texto puro y limpio
  const rawId = String(driverData.rut || "");
  const cleanId = rawId.replace(/\./g, '').replace(/-/g, '').toLowerCase().trim() || String(Date.now());
  
  // REGLA DE ORO: Usamos la ruta completa como un solo string para evitar fallos en el SDK minificado
  const docRef = doc(db, "drivers/" + cleanId);
  
  const payload = {
    id: cleanId,
    fullName: String(driverData.fullName || "").toUpperCase().trim(),
    rut: String(driverData.rut || "").toUpperCase().trim(),
    email: String(driverData.email || "").toLowerCase().trim(),
    address: String(driverData.address || "").trim(),
    phone: String(driverData.phone || "").trim(),
    nationality: String(driverData.nationality || "CHILENA").toUpperCase().trim(),
    birthDate: String(driverData.birthDate || "").split('T')[0],
    status: String(driverData.status || "Disponible"),
    sex: String(driverData.sex || "Masculino"),
    createdAt: serverTimestamp(),
  };

  // Guardado no bloqueante con mezcla de datos
  await setDoc(docRef, payload, { merge: true });
  return cleanId;
}

export async function updateDriver(db: any, id: string, data: any) {
  const docId = String(id);
  const docRef = doc(db, "drivers/" + docId);
  
  const cleanData: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      if (key === 'fullName' || key === 'nationality' || key === 'rut') {
        cleanData[key] = String(data[key]).toUpperCase().trim();
      } else {
        cleanData[key] = String(data[key]).trim();
      }
    }
  });

  return await updateDoc(docRef, cleanData);
}

export async function deleteDriver(db: any, id: string) {
  const docId = String(id);
  return await deleteDoc(doc(db, "drivers/" + docId));
}
