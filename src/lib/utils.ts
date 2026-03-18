import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Vehicle } from "./types";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getVehicleDisplayName(vehicle: Pick<Vehicle, 'busNumber' | 'vehicleType'> | string): string {
  const busNumber = typeof vehicle === 'string' ? vehicle : (vehicle?.busNumber || "");

  if (busNumber.startsWith('M')) {
    return `Minibus ${busNumber}`;
  }
  if (busNumber.startsWith('B')) {
    return `Bus ${busNumber}`;
  }
  return busNumber || 'Vehículo sin nombre';
}

/**
 * REGLA DE ORO - SEGURIDAD NUCLEAR
 * Evita el error "n.indexOf is not a function"
 */
export function safeIndexOf(value: any, search: any): number {
  if (value === null || value === undefined) return -1;
  if (typeof value === "string") return value.indexOf(search);
  if (Array.isArray(value)) return value.indexOf(search);
  try {
    return String(value).indexOf(search);
  } catch {
    return -1;
  }
}

/**
 * Garantiza que el valor sea un string usable por React
 */
export function safeString(value: any): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  try {
    return String(value);
  } catch {
    return "";
  }
}

/**
 * PARCHE FECHAS CHILE (DD/MM/YYYY -> YYYY-MM-DD)
 */
export function normalizeDate(date: any): string {
  if (!date) return "";

  if (typeof date === "string") {
    if (date.includes("/")) {
      const [d, m, y] = date.split("/");
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return date.split("T")[0];
  }

  if (date?.toDate) {
    try {
      return date.toDate().toISOString().split("T")[0];
    } catch {
      return "";
    }
  }

  return "";
}

/**
 * Normaliza licencias de objeto a array
 */
export function normalizeLicencias(value: any): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "object") {
    return Object.keys(value).filter(k => value[k] === true);
  }
  if (typeof value === "string") return [value];
  return [];
}
