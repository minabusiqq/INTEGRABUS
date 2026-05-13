'use client';

import { Timestamp } from "firebase/firestore";

export type VehicleStatus = 'Active' | 'In Route' | 'Maintenance' | 'Retired';
export type VehicleType = 'Bus' | 'Minibus';

export type MaintenanceType = 'Correctivo' | 'Preventivo' | 'Predictivo';
export type MaintenanceStatus = 'En Progreso' | 'Finalizado';

export type MaintenanceLog = {
  id: string;
  vehicleId: string;
  vehicleBusNumber: string; 
  vehicleLicensePlate: string;
  maintenanceType: MaintenanceType;
  status: MaintenanceStatus;
  startDate: Timestamp;
  estimatedEndDate?: Timestamp;
  endDate?: Timestamp;
  company: string;
  mechanic: string;
  mileage: number;
  fuelLevel: string;
  description: string;
  finalReport?: string;
  reportFileUrl?: string;
  createdAt: any;
  qrCodeUrl?: string; 
};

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
  lastTireMeasurementDetails?: string | null;
  lastFuelLogDetails?: string | null;
  technicalRevisionUrl?: string | null;
  circulationPermitUrl?: string | null;
  soapUrl?: string | null;
  ds80Url?: string | null;
  maintenanceUrls?: string[];
  additionalInsuranceUrls?: string[];
  otherDocumentsUrls?: string[];
  customFields?: Record<string, string>;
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
    licenses: string[];
    licenseExpiryDate?: string | null;
    nextOccupationalExamDate?: string | null;
    proximosExamenesGranAlturaGeografica?: string | null;
    proximaEvaluacionPsicolaboral?: string | null;
    preOccupationalExamDate?: string | null;
    photoUrl?: string | null;
    licenciaConducirUrl?: string | null;
    cedulaIdentidadUrl?: string | null;
    hojaDeVidaConductorUrl?: string | null;
    certificadoAntecedentesPenalesUrl?: string | null;
    cvUrl?: string | null;
    contratoTrabajoUrl?: string | null;
    previsionUrl?: string | null;
    informeEvaluacionPreocupacionalUrl?: string | null;
    resultadoExamenDrogasUrl?: string | null;
    psicosensotecnicoUrl?: string | null;
    informeEvaluacionPreocupacionalGranAlturaUrl?: string | null;
    informeEvaluacionPsicolaboralUrl?: string | null;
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

export type TirePosition =
  | 'front-left'
  | 'front-right'
  | 'rear-left-outer'
  | 'rear-left-inner'
  | 'rear-right-inner'
  | 'rear-right-outer'
  | 'rear-left'
  | 'rear-right';

export interface TireMeasurementData {
  groove1: number;
  groove2: number;
  groove3: number;
  brand: string;
  vehicleMileage: number;
  notes: string;
  recommendations?: string;
}

export interface TireMeasurement extends TireMeasurementData {
  id: string;
  vehicleId: string;
  tirePositionId: TirePosition;
  tirePositionLabel: string;
  measuredAt: Timestamp;
  averageDepth: number;
}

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
    baseAlcoholTest: 'SI' | 'NO';
    baseAlcoholTestResult?: 'POSITIVO' | 'NEGATIVO';
    busAlcoholTest: 'SI' | 'NO';
    busAlcoholTestResult?: 'POSITIVO' | 'NEGATIVO';
    circulationPermit: 'SI' | 'NO';
    mandatoryInsurance: 'SI' | 'NO';
    technicalRevision: 'SI' | 'NO';
    routeCard: 'SI' | 'NO';
    registration: 'SI' | 'NO';
    lastMaintenanceDate: Timestamp | string;
    mileage: string;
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

export interface KpiEntry {
  id: string;
  driverId: string;
  evaluationType: 'daily' | 'weekly' | 'monthly';
  createdAt: any;
  kpiValues: Record<string, number>;
  overallScore: number;
}

export type KpiEntryData = Omit<KpiEntry, 'id' | 'createdAt'>;

export interface UserProfile {
    uid: string;
    email: string;
    role: 'admin' | 'viewer';
    createdAt: any;
    displayName?: string;
    photoURL?: string;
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
    rejectionReason?: string;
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
    driverId?: string;
    driverName: string;
    driverRut: string;
    timestamp: string;
    resultValue: number;
    resultUnit: string;
    deviceName?: string;
    deviceSerial?: string;
    location?: string;
    uploadBatchId: string;
}

export type AlcoholTestUploadData = Omit<AlcoholTest, 'id'>;

export interface Talk {
  id: string;
  date: Timestamp;
  topic: string;
  presenter: string;
  participants: { name: string, rut: string }[];
  signatureSheetUrl: string | null;
  createdAt: Timestamp;
}

export type NovedadType = 'incidente' | 'falla_mecanica';
export type NovedadStatus = 'alerta_roja' | 'investigacion' | 'plan_de_accion' | 'cerrado' | 'alerta_amarilla' | 'registro_de_falla' | 'orden_de_trabajo';

export interface Novedad {
  id: string;
  type: NovedadType;
  status: NovedadStatus;
  createdAt: Timestamp;
  createdBy: string;
  incidentTimestamp: Timestamp; 
  vehicleId: string;
  vehicleBusNumber: string;
  vehicleLicensePlate: string;
  driver1Id: string;
  driver1Name: string;
  description: string;
  severity?: 'alto_potencial' | 'leve';
  conductorRelato?: string;
  investigationDocs?: string[];
  planDeAccionDocs?: string[];
  informeTallerDocUrl?: string;
}

export type NovedadHistoryEntry = {
  id: string;
  timestamp: Timestamp;
  status: NovedadStatus;
  user: string;
  notes?: string;
};

export interface Quote {
    id: string;
    folio: number;
    fecha: string;
    nombreContacto?: string;
    razonSocial?: string;
    rutCliente?: string;
    servicios: {
        nombreServicio?: string;
        turno?: string;
        recorridos: {
            dia?: string;
            horario?: string;
            origen?: string;
            destino?: string;
            comentarios?: string;
        }[];
        ofertas: {
            equipo?: string;
            servicio?: string;
            unidad?: string;
            tarifa?: number;
        }[];
    }[];
    tipoVehiculo?: string;
    fechaInicio?: string;
    consideraciones?: string;
    totalGeneral: number;
    status: 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Facturada' | 'Pagada';
}
