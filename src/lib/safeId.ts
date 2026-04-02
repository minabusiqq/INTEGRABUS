
'use client';

/**
 * 🔒 BLINDAJE DE IDENTIDAD V1.0
 * Garantiza que el ID enviado a Firestore sea siempre un String puro.
 * Erradica el error "TypeError: n.indexOf is not a function".
 */
export function safeId(id: any): string {
  if (!id) return "";
  if (typeof id === "string") return id.trim();
  if (id.id) return String(id.id).trim();
  const final = String(id).trim();
  return final === "[object Object]" ? "" : final;
}
