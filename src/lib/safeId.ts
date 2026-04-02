'use client';

/**
 * 🔒 FUNCIÓN GLOBAL DE BLINDAJE DE IDS
 * Garantiza que el ID enviado a Firestore sea siempre un String.
 * Previene el error "TypeError: e.indexOf is not a function".
 */
export function safeId(id: any): string {
  if (!id) return "";
  if (typeof id === "string") return id;
  if (id.id) return String(id.id);
  return String(id);
}
