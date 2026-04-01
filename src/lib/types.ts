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
    licenciaConducirUrl?: string | null;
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
    licenses: string[];
    licenseExpiryDate?: string | null;
    nextOccupationalExamDate?: string | null;
    proximosExamenesGranAlturaGeografica?: string | null;
    proximaEvaluacionPsicolaboral?: string | null;
};

export type ChecklistStatus = 'pending' | 'approved' | 'rejected';

export type Checklist = {
    id: string;
    createdAt: any;
    status: ChecklistStatus;
    driverName: string;
    driverRut: string;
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
    baseAlcoholTest: 'SI' | 'NO';
    baseAlcoholTestResult?: 'POSITIVO' | 'NEGATIVO';
    busAlcoholTest: 'SI' | 'NO';
    busAlcoholTestResult?: 'POSITIVO' | 'NEGATIVO';
    circulationPermit: 'SI' | 'NO';
    mandatoryInsurance: 'SI' | 'NO';
    technicalRevision: 'SI' | 'NO';
    routeCard: 'SI' | 'NO';
    registration: 'SI' | 'NO';
    driverSeatbelt: 'SI' | 'NO';
    passengerSeatbelts: 'SI' | 'NO';
    passengerSeatbeltsObservation?: string;
    tachograph: 'SI' | 'NO';
    drowsinessDetector: 'SI' | 'NO';
    alcoholmeter: 'SI' | 'NO';
    anchoredSeats: 'SI' | 'NO';
    fireExtinguisher: 'SI' | 'NO';
    armrests: 'SI' | 'NO';
    driverSeatCondition: 'SI' | 'NO';
    frontLights: 'SI' | 'NO';
    rearLights: 'SI' | 'NO';
    reverseAlarm: 'SI' | 'NO';
    reverseCamera: 'SI' | 'NO';
    interiorLights: 'SI' | 'NO';
    steering: 'SI' | 'NO';
    windshieldWipers: 'SI' | 'NO';
    brakes: 'SI' | 'NO';
    tiresGoodCondition: 'SI' | 'NO';
    tiresObservation?: string;
    spareTire: 'SI' | 'NO';
    windshield: 'SI' | 'NO';
    doorsAndCabin: 'SI' | 'NO';
    fitToDrive: 'SI' | 'NO';
    medication: 'SI' | 'NO';
    noAlcohol: 'SI' | 'NO';
    knowsWhoToInform: 'SI' | 'NO';
    rested8Hours: 'SI' | 'NO';
};

export type FuelLog = {
  id: string;
  vehicleId: string;
  timestamp: any;
  mileage: number;
  liters: number;
  kmPerLiter?: number;
  previousMileage?: number;
  pricePerLiter?: number;
  kilometersTraveled?: number;
  litersPerKm?: number;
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

export interface Talk {
  id: string;
  date: Timestamp;
  topic: string;
  presenter: string;
  participants: { name: string, rut: string }[];
  signatureSheetUrl: string | null;
  createdAt: Timestamp;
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
