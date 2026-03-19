'use client';

import { Timestamp } from "firebase/firestore";

export type VehicleStatus = 'Active' | 'In Route' | 'Maintenance' | 'Retired';
export type VehicleType = 'Bus' | 'Minibus';

export type MaintenanceType = 'Correctivo' | 'Preventivo' | 'Predictivo';
export type MaintenanceStatus = 'En Progreso' | 'Finalizado';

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
};

export type DriverStatus =
  | 'Disponible'
  | 'En Ruta'
  | 'Enfermo con licencia médica'
  | 'En proceso de exámenes para aprobación'
  | 'En proceso de acreditación';

export type Driver = {
    id: string;
    createdAt?: any;
    fullName: string;
    rut: string;
    birthDate: string | null;
    address: string;
    phone: string;
    nationality: string;
    sex: string;
    status: DriverStatus;
    email: string;
    photoUrl?: string | null;
    cedulaIdentidadUrl?: string | null;
    hojaDeVidaConductorUrl?: string | null;
    certificadoAntecedentesPenalesUrl?: string | null;
    cvUrl?: string | null;
    contratoTrabajoUrl?: string | null;
    previsionUrl?: string | null;
    acreditacionTeckUrl?: string | null;
    acreditacionCollahuasiUrl?: string | null;
    acreditacionQuebradaBlancaUrl?: string | null;
    cursosMutualUrls?: string[];
    cursosCmdicUrls?: string[];
    cursosTeckUrls?: string[];
    licenciasInternasUrls?: string[];
    certificacionesUrls?: string[];
    otrosDocumentosUrls?: string[];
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
  kmPerLiter?: number;
  litersPerKm?: number;
};

export interface UserProfile {
    uid: string;
    email: string;
    role: 'admin' | 'viewer';
    createdAt: any;
}

export interface ServiceSchedule {
    id: string;
    createdAt: any;
    date: string;
    timeAtBase: string;
    timeAtPosition: string;
    serviceStartTime: string;
    estimatedArrivalTime: string;
    origin: string;
    destination: string;
    intermediateStops?: string;
    serviceDescription: string;
    client: string;
    spotServiceDetails?: string;
    vehicleId: string;
    driver1Id: string;
    driver2Id?: string;
    status: 'Programado' | 'Confirmado' | 'En Curso' | 'En Ruta' | 'Completado' | 'Cancelado' | 'Retrasado';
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

export interface Talk {
  id: string;
  date: Timestamp;
  topic: string;
  presenter: string;
  participants: { name: string, rut: string }[];
  signatureSheetUrl: string | null;
  createdAt: Timestamp;
}

export interface Novedad {
  id: string;
  type: 'incidente' | 'falla_mecanica';
  status: string;
  createdAt: Timestamp;
  createdBy: string;
  incidentTimestamp: Timestamp; 
  vehicleId: string;
  vehicleBusNumber: string;
  vehicleLicensePlate: string;
  driver1Id: string;
  driver1Name: string;
  description: string;
}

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
