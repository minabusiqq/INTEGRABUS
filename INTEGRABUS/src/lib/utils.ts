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
