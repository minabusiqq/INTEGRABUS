'use client';

/**
 * 🔥 PROTECCIÓN GLOBAL DE DATOS FIRESTORE
 * Limpia el objeto eliminando undefined y convirtiendo objetos complejos
 * en JSON plano para evitar errores de tipo en el SDK de producción.
 */
export function cleanFirestoreData(data: any) {
  const clean: any = {};

  for (const key in data) {
    const value = data[key];

    if (value === undefined) continue;

    // Si es una fecha, la dejamos pasar como objeto Date
    if (value instanceof Date) {
      clean[key] = value;
    } 
    // Si es un objeto (pero no null), lo aplanamos con stringify/parse
    else if (typeof value === "object" && value !== null) {
      clean[key] = JSON.parse(JSON.stringify(value));
    } 
    // De lo contrario, pasamos el valor primitivo
    else {
      clean[key] = value;
    }
  }

  return clean;
}
