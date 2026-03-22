
'use client';

import * as z from 'zod';

/**
 * ESQUEMA DE CONDUCTORES - BLINDADO
 * Se utiliza un objeto Zod puro para evitar colapsos en el motor de validación.
 */
export const driverFormSchema = z.object({
  fullName: z.string().min(1, 'El nombre es obligatorio.'),
  rut: z.string().min(1, 'El RUT es obligatorio.'),
  birthDate: z.string().optional().nullable(),
  address: z.string().min(1, 'La dirección es obligatoria.'),
  phone: z.string().min(1, 'El teléfono es obligatorio.'),
  nationality: z.string().min(1, 'La nacionalidad es obligatoria.'),
  sex: z.string().min(1, 'El sexo es obligatorio.'),
  status: z.enum([
    'Disponible',
    'En Ruta',
    'Enfermo con licencia médica',
    'En proceso de exámenes para aprobación',
    'En proceso de acreditación',
  ]),
  email: z.string().email('Email inválido.'),
});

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
});
