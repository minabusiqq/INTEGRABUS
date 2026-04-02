'use client';

/**
 * 🔒 SANITIZADOR UNIVERSAL FIRESTORE V1.0
 * Convierte datos complejos, objetos de selectores y timestamps en tipos primitivos seguros.
 * Elimina de raíz el error "TypeError: n.indexOf is not a function".
 */
export function sanitizeFirestore(data: any): any {
  if (data === null || data === undefined) return null;

  if (data instanceof Date) return data;

  if (Array.isArray(data)) {
    return data.map((v) => sanitizeFirestore(v));
  }

  if (typeof data === "object") {
    // Caso 1: Objeto de selector {label, value} -> extrae solo el valor
    if ("label" in data && "value" in data) {
      return String(data.value);
    }

    // Caso 2: Timestamp de Firestore -> convierte a Objeto Date nativo
    if ("seconds" in data && "nanoseconds" in data) {
      return new Date(data.seconds * 1000);
    }

    const clean: any = {};

    for (const key in data) {
      const value = data[key];

      if (value === undefined) continue;

      if (typeof value === "object") {
        clean[key] = sanitizeFirestore(value);
      } else {
        clean[key] = value;
      }
    }

    return clean;
  }

  if (typeof data === "number") return data;
  if (typeof data === "boolean") return data;

  // Forzado de String para cualquier otro tipo de dato
  return String(data);
}
