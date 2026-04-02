'use client';

/**
 * 🔒 FUNCIÓN DE BLINDAJE DE IDS FIRESTORE
 * Garantiza que cualquier ID sea transformado a string puro.
 * Erradica el error "TypeError: n.indexOf is not a function".
 */
export function ensureStringId(id: any): string {
  if (!id) return "";

  if (typeof id === "string") return id.trim();

  if (typeof id === "object" && id !== null && "id" in id) {
    return String(id.id).trim();
  }

  return String(id).trim();
}
