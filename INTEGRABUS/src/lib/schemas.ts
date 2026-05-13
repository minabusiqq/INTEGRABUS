'use client';

import * as z from 'zod';

export const vehicleFormSchema = z.object({
  busNumber: z.string().min(1, 'El número de bus es requerido'),
  licensePlate: z.string().min(1, 'La patente es requerida'),
  vehicleType: z.enum(['Bus', 'Minibus'], { required_error: 'El tipo de vehículo es requerido.' }),
  make: z.string().min(1, 'La marca es requerida'),
  model: z.string().min(1, 'El modelo es requerido'),
  year: z.coerce.number().int().min(1900, 'Año inválido'),
  chassisNumber: z.string().min(1, 'El número de chasis es requerido'),
  engineNumber: z.string().min(1, 'El número de motor es requerido'),
  status: z.enum(['Active', 'In Route', 'Maintenance', 'Retired']),

  lastTechnicalRevisionDate: z.string().optional().nullable(),
  nextTechnicalRevisionDate: z.string().optional().nullable(),
  lastInsuranceDate: z.string().optional().nullable(),
  nextInsuranceDate: z.string().optional().nullable(),
  lastCirculationPermitDate: z.string().optional().nullable(),
  nextCirculationPermitDate: z.string().optional().nullable(),
  lastMaintenanceDate: z.string().optional().nullable(),

  lastTireMeasurementDetails: z.string().optional().nullable(),
  lastFuelLogDetails: z.string().optional().nullable(),
});


export const driverFormSchema = z.object({
  fullName: z.string().min(1, 'Nombres y apellidos son requeridos.'),
  rut: z.string().min(1, 'RUT es requerido.'),
  birthDate: z.string().nullable().optional(),
  address: z.string().min(1, 'La dirección es requerida.'),
  phone: z.string().min(1, 'El teléfono es requerido.'),
  nationality: z.string().min(1, 'La nacionalidad es requerida.'),
  sex: z.string().min(1, 'El sexo es requerido.'),
  status: z.enum([
    'Disponible',
    'En Ruta',
    'Enfermo con licencia médica',
    'En proceso de exámenes para aprobación',
    'En proceso de acreditación',
  ]),
  email: z.string().email('Email inválido.'),
  preOccupationalExamDate: z.string().optional().nullable(),
  nextOccupationalExamDate: z.string().optional().nullable(),
  licenseExpiryDate: z.string().optional().nullable(),
  proximosExamenesGranAlturaGeografica: z.string().optional().nullable(),
  proximaEvaluacionPsicolaboral: z.string().optional().nullable(),
});
