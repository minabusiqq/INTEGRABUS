
'use client';

/**
 * 🔒 ESCUDO ANTIFALLO FIREBASE V10.0
 * Garantiza que cada ID enviado sea una cadena de texto pura.
 * Elimina el error "indexOf is not a function" de raíz en producción.
 */
export function safeId(id: any): string {
  if (id === null || id === undefined) {
    return `gen_${Date.now()}`;
  }
  
  if (typeof id === 'string') {
    const val = id.trim();
    if (val === '' || val === '[object Object]') {
        return `id_${Date.now()}`;
    }
    return val;
  }
  
  if (typeof id === 'number') {
    return String(id);
  }
  
  const final = String(id).trim();
  if (final === '[object Object]' || !final) {
      return `id_${Date.now()}`;
  }
  
  return final;
}
