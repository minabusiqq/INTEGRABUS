import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Vehicle } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getVehicleDisplayName(vehicle: Pick<Vehicle, 'busNumber' | 'vehicleType'> | string): string {
  const busNumber = typeof vehicle === 'string' ? vehicle : vehicle.busNumber;

  if (busNumber?.startsWith('M')) {
    return `Minibus ${busNumber}`;
  }
  if (busNumber?.startsWith('B')) {
    return `Bus ${busNumber}`;
  }
  return busNumber || 'Vehículo sin nombre';
}

/**
 * REGLA DE ORO: Normalización universal de licencias
 */
export function normalizeLicenses(value: any): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "object") {
    return Object.keys(value).filter(k => value[k] === true);
  }
  if (typeof value === "string") {
    return [value];
  }
  return [];
}

/**
 * REGLA DE ORO: Fix de fechas para Chile (DD/MM/YYYY a YYYY-MM-DD)
 */
export function parseDateCL(date: any): string {
  if (!date) return "";
  const dateStr = String(date);
  if (dateStr.includes("-")) return dateStr.split('T')[0];
  
  const parts = dateStr.split("/");
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return "";
}
