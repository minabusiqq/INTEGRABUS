'use client';

/**
 * 🛡️ BLINDAJE DE IDENTIDAD
 * Garantiza que cualquier ID sea un String puro para evitar errores en el SDK.
 */
export function ensureStringId(id: any): string {
  if (id === null || id === undefined) return "";
  
  if (typeof id === "string") return id.trim();

  if (typeof id === "object" && "id" in id) {
    return String(id.id).trim();
  }

  const result = String(id).trim();
  return result === "[object Object]" ? "" : result;
}
