'use client';

/**
 * 🔒 SANITIZADOR UNIVERSAL FIRESTORE
 * Convierte objetos corruptos (selectores, timestamps) en tipos primitivos seguros.
 */
export function sanitizeFirestore(data: any): any {
  if (data === null || data === undefined) return null;

  if (data instanceof Date) return data;

  if (Array.isArray(data)) {
    return data.map((v) => sanitizeFirestore(v));
  }

  if (typeof data === "object") {
    // Si es un objeto de selector {label, value}
    if ("label" in data && "value" in data) {
      return String(data.value);
    }

    // Si es un Timestamp de Firestore
    if ("seconds" in data && "nanoseconds" in data) {
      return new Date(data.seconds * 1000);
    }

    const clean: any = {};
    for (const key in data) {
      const value = data[key];
      if (value === undefined) continue;
      clean[key] = sanitizeFirestore(value);
    }
    return clean;
  }

  if (typeof data === "number") return data;
  if (typeof data === "boolean") return data;

  return String(data);
}
