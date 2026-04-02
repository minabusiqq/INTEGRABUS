'use client';

/**
 * 🔒 ESCUDO ANTIFALLO FIREBASE V1.0
 * Garantiza que cada ID enviado sea una cadena de texto pura.
 * Elimina el error "indexOf is not a function" de raíz.
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) {
    return `gen_${Date.now()}`;
  }
  
  if (typeof id === 'string') {
    const val = id.trim();
    return (val === '' || val === '[object Object]') ? `id_${Date.now()}` : val;
  }
  
  if (typeof id === 'number') {
    return String(id);
  }
  
  const final = String(id).trim();
  return (final === '[object Object]' || !final) ? `id_${Date.now()}` : final;
}