'use client';

/**
 * REGLA DE ORO — AI GUARDRAILS
 * Garantiza que cualquier ID enviado a Firestore sea un string válido.
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) {
    return `gen_${Date.now()}`;
  }
  
  if (typeof id === 'string') {
    const trimmed = id.trim();
    return (trimmed === '' || trimmed === '[object Object]') ? `id_${Date.now()}` : trimmed;
  }
  
  if (typeof id === 'number') {
    return String(id);
  }
  
  const finalId = String(id).trim();
  return (finalId === '[object Object]' || !finalId) ? `id_${Date.now()}` : finalId;
}
