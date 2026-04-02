'use client';

/**
 * 🔒 SANITIZADOR GLOBAL DE DATOS FIRESTORE V3.0
 * Limpia objetos complejos y los convierte en tipos primitivos seguros.
 */
export function sanitizeFirestoreData(data: any): any {
  if (data === undefined || data === null) return null;

  if (data instanceof Date) return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeFirestoreData(item));
  }

  if (typeof data === "object") {
    // Si es un objeto de selector (Gemini suele enviar esto)
    if ("value" in data && typeof data.value === "string") {
      return data.value;
    }

    // Si es un Timestamp de Firestore
    if ("seconds" in data && "nanoseconds" in data) {
      return new Date(data.seconds * 1000);
    }

    const clean: any = {};
    for (const key in data) {
      const value = data[key];
      if (value !== undefined) {
        clean[key] = sanitizeFirestoreData(value);
      }
    }
    return clean;
  }

  return data;
}
