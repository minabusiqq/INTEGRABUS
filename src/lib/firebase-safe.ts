'use client';

/**
 * Limpia y normaliza objetos antes de enviarlos a Firestore.
 * Elimina undefined y null para evitar que el SDK de Firebase colapse.
 */
export function normalizeFirestoreData(data: any): any {
  if (data === null || data === undefined) return '';
  
  // Si es un array, limpiar cada elemento
  if (Array.isArray(data)) {
    return data.map(v => normalizeFirestoreData(v));
  }
  
  // Si es un objeto, limpiar sus propiedades
  if (typeof data === 'object') {
    // Si es un Timestamp de Firestore o un objeto Date, lo dejamos pasar
    if (data.seconds !== undefined || data instanceof Date) return data;
    
    const clean: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        const val = data[key];
        // REGLA: Nunca enviar undefined o null a Firestore
        if (val === undefined || val === null) {
          clean[key] = '';
        } else {
          clean[key] = normalizeFirestoreData(val);
        }
      }
    }
    return clean;
  }
  
  return data;
}
