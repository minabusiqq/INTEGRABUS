'use client';

/**
 * REGLA DE ORO — AI GUARDRAILS
 * Garantiza que cualquier ID enviado a Firestore sea un string válido y no nulo.
 * Previene el error crítico "TypeError: n.indexOf is not a function" en el SDK.
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) {
    return `id_${Date.now()}`;
  }
  
  // Si es un string, lo limpiamos de espacios y caracteres de escape
  if (typeof id === 'string') {
    const trimmed = id.trim();
    if (trimmed === '' || trimmed === 'undefined' || trimmed === 'null') {
        return `id_${Date.now()}`;
    }
    return trimmed;
  }
  
  // Si es un número, lo convertimos directamente
  if (typeof id === 'number') {
    return String(id);
  }
  
  // Si es un objeto (error común de pasar el objeto driver en vez de driver.id)
  if (typeof id === 'object') {
    if (id.id) return String(id.id).trim();
    if (id.uid) return String(id.uid).trim();
    // Fallback para evitar el error indexOf
    return `obj_${Date.now()}`;
  }

  return String(id).trim() || `gen_${Date.now()}`;
}
