import { Timestamp } from "firebase/firestore";

function cleanValue(value: any): any {
  if (value === undefined) {
    return null;
  }

  if (value === null) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (value instanceof Date) {
    return value;
  }

  if (value instanceof Timestamp) {
    return value.toDate();
  }

  if (Array.isArray(value)) {
    return value.map(cleanValue);
  }

  if (typeof value === "object") {
    // detectar selects {label,value}
    if ("value" in value && value.value !== undefined) {
      return String(value.value);
    }

    // limpiar objeto completo
    const result: any = {};
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        result[key] = cleanValue(value[key]);
      }
    }
    return result;
  }

  return String(value);
}

export function sanitizeFirestoreData(data: any) {
  if (!data || typeof data !== "object") return data;
  
  const clean: any = {};
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      clean[key] = cleanValue(data[key]);
    }
  }
  return clean;
}
