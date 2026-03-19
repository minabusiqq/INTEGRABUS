import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Vehicle } from "./types";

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
 * PARCHE FECHAS CHILE (DD/MM/YYYY -> YYYY-MM-DD)
 * Normaliza cualquier entrada de fecha para ser usada en inputs HTML.
 */
export function normalizeDate(date: any): string {
  if (!date) return ""

  if (typeof date === "string") {
    if (date.includes("/")) {
      const [d, m, y] = date.split("/")
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    }
    return date.split("T")[0]
  }

  if (date?.toDate) {
    try {
      return date.toDate().toISOString().split("T")[0]
    } catch {
      return ""
    }
  }

  return ""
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
