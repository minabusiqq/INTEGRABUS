'use client';

/**
 * 🔒 BLINDAJE CRÍTICO DE IDS FIRESTORE
 * Garantiza que cualquier ID sea transformado a string puro.
 * Erradica el error "TypeError: n.indexOf is not a function".
 */
export function ensureStringId(id: any): string {
  if (id === null || id === undefined) {
    console.error("❌ Firestore ID nulo o indefinido detectado.");
    return `error_id_${Date.now()}`;
  }

  // Si ya es un string, lo limpiamos
  if (typeof id === "string") {
    const trimmed = id.trim();
    if (trimmed === "" || trimmed === "[object Object]") {
       return `invalid_id_${Date.now()}`;
    }
    return trimmed;
  }

  // Si es un objeto (como un Proxy de React o un documento), intentamos extraer el ID
  if (typeof id === "object") {
    if ("id" in id && typeof id.id === "string") {
      return String(id.id).trim();
    }
    // Si es un objeto de selector {label, value}
    if ("value" in id) {
      return String(id.value).trim();
    }
  }

  // Conversión final forzada
  const finalId = String(id).trim();
  if (finalId === "[object Object]") {
      return `object_error_${Date.now()}`;
  }

  return finalId;
}
