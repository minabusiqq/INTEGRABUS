'use client';

/**
 * 🔒 ESCUDO DE IDENTIDAD FIRESTORE V3.0
 * Garantiza que cualquier ID sea transformado a string puro.
 * Erradica el error "TypeError: n.indexOf is not a function" de raíz.
 */
export function ensureStringId(id: any): string {
  if (id === null || id === undefined) {
    return "";
  }

  // Si es un objeto DocumentReference o similar, extraemos el ID
  if (typeof id === "object" && id !== null && "id" in id) {
    return String(id.id).trim();
  }

  const final = String(id).trim();
  
  // Evitar que el objeto entero se convierta en la cadena "[object Object]"
  if (final === "" || final === "[object Object]") {
    return "";
  }
  
  return final;
}

// Alias para compatibilidad con código anterior
export const safeId = ensureStringId;
