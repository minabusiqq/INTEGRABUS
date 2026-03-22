
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Vehicle } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Genera el nombre de visualización profesional de un vehículo.
 * Asegura que B105 y otros sigan el estándar corporativo.
 */
export function getVehicleDisplayName(vehicle: Pick<Vehicle, 'busNumber' | 'vehicleType'> | string): string {
  const busNumber = String(typeof vehicle === 'string' ? vehicle : (vehicle?.busNumber || ""));

  if (busNumber.startsWith('M')) {
    return `Minibus ${busNumber}`;
  }
  if (busNumber.startsWith('B')) {
    return `Bus ${busNumber}`;
  }
  
  return busNumber || 'Vehículo sin nombre';
}

/**
 * NORMALIZADOR DE FECHAS SEGURO
 */
export function normalizeDate(date: any): string {
  if (!date) return "";

  if (date?.toDate && typeof date.toDate === 'function') {
    try {
      return date.toDate().toISOString().split("T")[0];
    } catch {
      return "";
    }
  }

  if (typeof date === "string") {
    if (date.includes("/")) {
      const parts = date.split("/");
      if (parts.length === 3) {
        const d = parts[0].padStart(2, '0');
        const m = parts[1].padStart(2, '0');
        const y = parts[2];
        return `${y}-${m}-${d}`;
      }
    }
    return date.split("T")[0];
  }

  return "";
}
