'use client';

/**
 * 🔒 FUNCIÓN DE BLINDAJE DE IDS FIRESTORE
 * Garantiza que cualquier ID sea transformado a string puro.
 * Erradica el error "TypeError: n.indexOf is not a function".
 */
export function ensureStringId(id: any): string {
  if (id === null || id === undefined) return "";

  if (typeof id === "string") return id.trim();

  if (typeof id === "object" && id !== null && "id" in id) {
    return String(id.id).trim();
  }

  const final = String(id).trim();
  // Evitar que el objeto entero se convierta en la cadena "[object Object]"
  return final === "[object Object]" ? "" : final;
}
