'use client';

/**
 * PARCHE NUCLEAR FIREBASE
 * Interceptor universal para garantizar que los datos enviados a Firestore
 * sean compatibles y no contengan valores 'undefined' que rompan el SDK.
 */
export function sanitizeFirestoreData(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null) return null;

  if (typeof obj === "string") return obj;
  if (typeof obj === "number") return obj;
  if (typeof obj === "boolean") return obj;

  if (obj instanceof Date) return obj;

  // Manejo de arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeFirestoreData(item));
  }

  // Manejo de objetos
  if (typeof obj === "object") {
    // Si detectamos que es un Timestamp de Firestore (tiene seconds y nanoseconds), lo dejamos pasar
    if (obj.seconds !== undefined && obj.nanoseconds !== undefined) {
      return obj;
    }

    const clean: any = {};

    Object.keys(obj).forEach((key) => {
      const value = obj[key];

      if (value === undefined) {
        clean[key] = null;
        return;
      }

      if (typeof value === "string") {
        clean[key] = value;
        return;
      }

      if (typeof value === "number") {
        clean[key] = value;
        return;
      }

      if (typeof value === "boolean") {
        clean[key] = value;
        return;
      }

      if (value instanceof Date) {
        clean[key] = value;
        return;
      }

      if (Array.isArray(value)) {
        clean[key] = value.map((v: any) => sanitizeFirestoreData(v));
        return;
      }

      if (typeof value === "object") {
        clean[key] = sanitizeFirestoreData(value);
        return;
      }

      clean[key] = String(value);
    });

    return clean;
  }

  return String(obj);
}
