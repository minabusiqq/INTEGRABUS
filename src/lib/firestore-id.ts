'use client';

/**
 * REGLA DE ORO — AI GUARDRAILS
 * Garantiza que cualquier ID enviado a Firestore sea un string válido.
 * Evita el error "indexOf is not a function" en el SDK de Firebase.
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) {
    return `gen_${Date.now()}`;
  }
  
  if (typeof id === 'string') {
    const trimmed = id.trim();
    if (trimmed === '' || trimmed === '[object Object]') {
        return `id_${Date.now()}`;
    }
    return trimmed;
  }
  
  if (typeof id === 'number') {
    return String(id);
  }
  
  const finalId = String(id).trim();
  if (finalId === '[object Object]' || !finalId) {
      return `id_${Date.now()}`;
  }
  return finalId;
}