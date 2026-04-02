'use client';

/**
 * 🔒 FUNCIÓN DE BLINDAJE DE IDS FIRESTORE
 * Garantiza que cualquier ID sea transformado a string puro.
 * Erradica el error "TypeError: n.indexOf is not a function".
 */
export function ensureStringId(id: any): string {
  if (!id) throw new Error("Firestore ID inválido");

  if (typeof id === "string") return id;

  if (typeof id === "object" && "id" in id) {
    return String(id.id);
  }

  return String(id);
}

export function safeId(id: any): string {
  if (!id) return "";
  if (typeof id === "string") return id;
  if (id.id) return String(id.id);
  return String(id);
}
