/**
 * 🔒 SANITIZADOR GLOBAL DE DATOS FIRESTORE
 * Erradica el error 'indexOf' al convertir objetos de selectores y timestamps
 * en tipos primitivos antes de enviarlos a la base de datos.
 */
export function sanitizeFirestoreData(data: any): any {
  if (data === undefined) return null;

  if (data === null) return null;

  if (data instanceof Date) return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeFirestoreData(item));
  }

  if (typeof data === "object") {
    // Si es un objeto de selector (React-Select o Shadcn Select con objetos)
    if ("value" in data && (typeof data.value === "string" || typeof data.value === "number")) {
      return String(data.value);
    }

    // Si es un Timestamp de Firestore
    if ("seconds" in data && "nanoseconds" in data) {
      return new Date(data.seconds * 1000);
    }

    const clean: any = {};

    for (const key in data) {
      const value = data[key];

      if (value !== undefined) {
        clean[key] = sanitizeFirestoreData(value);
      }
    }

    return clean;
  }

  return data;
}
