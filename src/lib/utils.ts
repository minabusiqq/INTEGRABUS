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
 * Garantiza que siempre sea un array de strings.
 */
export function normalizeLicenses(value: any): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(v => String(v));
  
  // Si llega como objeto de checkboxes { A2: true, C: true }
  if (typeof value === "object") {
    return Object.keys(value).filter(k => value[k] === true || value[k] === "true");
  }
  
  // Si llega como string único
  if (typeof value === "string") {
    return [value];
  }
  
  return [];
}

/**
 * REGLA DE ORO: Fix de fechas para Chile (DD/MM/YYYY a YYYY-MM-DD)
 * Asegura compatibilidad con inputs nativos.
 */
export function parseDateCL(date: any): string {
  if (!date) return "";
  const dateStr = String(date);
  
  // Si ya es formato ISO
  if (dateStr.includes("-")) return dateStr.split('T')[0];
  
  // Si es formato chileno con /
  const parts = dateStr.split("/");
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  
  return "";
}
