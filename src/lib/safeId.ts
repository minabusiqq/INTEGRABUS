'use client';

/**
 * 🔒 FUNCIÓN GLOBAL DE BLINDAJE DE IDS V2.0
 * Garantiza que el ID enviado a Firestore sea siempre un String puro.
 * Previene el error "TypeError: e.indexOf is not a function".
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) return "";
  
  if (typeof id === "string") return id.trim();
  
  if (typeof id === "object" && id !== null && "id" in id) {
    return String(id.id).trim();
  }
  
  const final = String(id).trim();
  return final === "[object Object]" ? "" : final;
}
