'use client';

/**
 * 🔒 MOTOR DE SANITIZACIÓN UNIVERSAL
 * Convierte objetos complejos (Selects de React, Timestamps) en tipos primitivos seguros para Firestore.
 * Elimina la causa raíz del error "indexOf is not a function".
 */
export function sanitizeForFirestore(data: any): any {
  if (data === null || data === undefined) return null;

  // Preservar fechas nativas
  if (data instanceof Date) return data;

  // Procesar arrays recursivamente
  if (Array.isArray(data)) {
    return data.map((v) => sanitizeForFirestore(v));
  }

  if (typeof data === "object") {
    // 🛡️ CASO CRÍTICO: Detectar y limpiar objetos de componentes Select {label, value}
    if ("label" in data && "value" in data) {
      return String(data.value);
    }

    // 🛡️ CASO CRÍTICO: Convertir Timestamps de Firebase a objetos Date nativos
    if (data && typeof data.toDate === 'function') {
        return data.toDate();
    }
    if (data && typeof data.seconds === 'number' && typeof data.nanoseconds === 'number') {
        return new Date(data.seconds * 1000);
    }

    // Limpiar objetos normales recursivamente
    const clean: any = {};
    for (const key in data) {
      const value = data[key];
      // Eliminar undefined para evitar que Firestore colapse
      if (value === undefined) continue;
      clean[key] = sanitizeForFirestore(value);
    }
    return clean;
  }

  // Retornar primitivos (string, number, boolean)
  return data;
}
