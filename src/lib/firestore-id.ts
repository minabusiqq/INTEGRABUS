'use client';

/**
 * REGLA DE ORO — AI GUARDRAILS
 * Garantiza que cualquier ID enviado a Firestore sea un string válido.
 * Previene el error crítico "TypeError: e.indexOf is not a function" en el SDK.
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) {
    return `gen_${Date.now()}`;
  }
  
  if (typeof id === 'string') {
    const trimmed = id.trim();
    if (trimmed === '' || trimmed === 'undefined' || trimmed === 'null' || trimmed === '[object Object]') {
        return `id_${Date.now()}`;
    }
    return trimmed;
  }
  
  if (typeof id === 'number') {
    return String(id);
  }
  
  if (typeof id === 'object') {
    if (typeof id.id === 'string') return id.id;
    if (typeof id.uid === 'string') return id.uid;
  }

  const finalId = String(id).trim();
  if (finalId === '[object Object]' || !finalId) {
      return `id_${Date.now()}`;
  }
  
  return finalId;
}
