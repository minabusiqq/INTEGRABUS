'use client';

/**
 * SANITIZADOR DE SEGURIDAD V2.0
 * Versión simplificada que no interfiere con los tipos internos del SDK de Firebase.
 */
export function sanitizeFirestoreData(obj: any): any {
  if (obj === undefined || obj === null) return null;
  if (typeof obj !== "object") return obj;
  if (obj instanceof Date) return obj;
  
  // Dejar pasar objetos especiales de Firebase (como FieldValue o Timestamps)
  if (obj.constructor?.name === 'FieldValue' || (obj.seconds !== undefined && obj.nanoseconds !== undefined)) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(v => sanitizeFirestoreData(v));
  }

  const clean: any = {};
  Object.keys(obj).forEach((key) => {
    const val = obj[key];
    if (val === undefined) {
      clean[key] = null;
    } else {
      clean[key] = sanitizeFirestoreData(val);
    }
  });

  return clean;
}
