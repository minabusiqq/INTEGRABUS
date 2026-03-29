
'use client';

import { Timestamp } from "firebase/firestore";

export type VehicleStatus = 'Active' | 'In Route' | 'Maintenance' | 'Retired';
export type VehicleType = 'Bus' | 'Minibus';

export type Vehicle = {
  id: string;
  busNumber: string;
  licensePlate: string;
  make: string;
  model: string;
  year: number;
  chassisNumber: string;
  engineNumber: string;
  status: VehicleStatus;
  vehicleType: VehicleType;
  photoUrl: string | null;
  lastTechnicalRevisionDate?: string | null;
  nextTechnicalRevisionDate?: string | null;
  lastInsuranceDate?: string | null;
  nextInsuranceDate?: string | null;
  lastCirculationPermitDate?: string | null;
  nextCirculationPermitDate?: string | null;
  lastMaintenanceDate?: string | null;
  technicalRevisionUrl?: string | null;
  circulationPermitUrl?: string | null;
  soapUrl?: string | null;
  ds80Url?: string | null;
  maintenanceUrls?: string[];
  additionalInsuranceUrls?: string[];
  otherDocumentsUrls?: string[];
  customFields?: Record<string, string>;
};

export type ChecklistStatus = 'pending' | 'approved' | 'rejected';

export type Checklist = {
    id: string;
    createdAt: any;
    status: ChecklistStatus;
    driverId: string;
    driverName: string;
    driverRut: string;
    vehicleId: string;
    vehicleBusNumber: string;
    vehicleLicensePlate: string;
    startDate: Timestamp | string;
    endDate: Timestamp | string;
    contract: string;
    fuelLevel: string;
    adblueLevel: string;
    lastMaintenanceDate: Timestamp | string;
    mileage: string;
    observations?: string;
    approvedBy?: string;
    approverRut?: string;
    approvedAt?: any;
    rejectionReason?: string;
};

export type FuelLog = {
  id: string;
  vehicleId: string;
  timestamp: any;
  mileage: number;
  liters: number;
  pricePerLiter?: number;
  kilometersTraveled?: number;
  litersPerKm?: number;
  kmPerLiter?: number;
  previousMileage?: number;
};

export interface UserProfile {
    uid: string;
    email: string;
    role: 'admin' | 'viewer';
    createdAt: any;
}

export interface MiniDashData {
  trabajadores: number;
  accidentesFatales: number;
  tasaAccidentabilidad: number;
  dotacionMujeres: number;
  vehiculosOperativos: number;
  kilometrosDia: number;
  serviciosDia: number;
  clientesActivos: number;
}

export interface AlcoholTest {
    id: string;
    driverName: string;
    driverRut: string;
    timestamp: string; 
    resultValue: number;
    resultUnit: string;
    uploadBatchId: string;
}

export type AlcoholTestUploadData = Omit<AlcoholTest, 'id'>;

export interface Quote {
    id: string;
    folio: number;
    fecha: string;
    nombreContacto?: string;
    razonSocial?: string;
    rutCliente?: string;
    servicios: any[];
    totalGeneral: number;
    status: 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Facturada' | 'Pagada';
}

export interface Absence {
  id: string;
  staffRut: string;
  staffName: string;
  startDate: Timestamp;
  endDate: Timestamp;
  reason: string;
  createdAt: any;
}
