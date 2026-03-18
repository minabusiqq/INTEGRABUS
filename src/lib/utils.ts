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
 * PARCHE FECHAS CHILE
 * Convierte formatos DD/MM/YYYY o ISO a YYYY-MM-DD para inputs HTML.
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
    return date.toDate().toISOString().split("T")[0];
  }

  return "";
}
