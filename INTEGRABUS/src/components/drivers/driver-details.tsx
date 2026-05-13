'use client';

import type { Driver } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Badge } from '../ui/badge';
import {
  User,
  Cake,
  Home,
  Phone,
  Globe,
  Mail,
  FileText,
  CalendarDays,
} from 'lucide-react';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';

const statusColorClasses: Record<Driver['status'], string> = {
  Disponible:
    'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'En Ruta':
    'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  'Enfermo con licencia médica':
    'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  'En proceso de exámenes para aprobación':
    'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-300 dark:border-orange-700',
  'En proceso de acreditación':
    'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-700',
};

function WhatsAppIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function DetailItem({
  icon,
  label,
  value,
  children,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | number | null;
  children?: React.ReactNode;
}) {
  const Icon = icon;
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="flex items-center gap-2">
            <p className="text-base font-semibold">{value || 'No especificado'}</p>
            {children}
        </div>
      </div>
    </div>
  );
}

export function DriverDetails({ driver }: { driver: Driver }) {
    const imageUrl = driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE;

    const toLocalDate = (dateString?: string | null) => {
        if (!dateString || dateString.trim() === '') {
            return 'No especificado';
        }
        // Agregamos 'T00:00:00' para asegurar que la fecha se interprete en la zona horaria local del navegador
        const date = new Date(dateString + 'T00:00:00');
        if (isNaN(date.getTime())) {
            return 'Fecha inválida';
        }
        return date.toLocaleDateString('es-CL');
    };

  const birthDate = toLocalDate(driver.birthDate);
  const preOccupationalExamDate = toLocalDate(driver.preOccupationalExamDate);
  const nextOccupationalExamDate = toLocalDate(driver.nextOccupationalExamDate);
  const licenseExpiryDate = toLocalDate(driver.licenseExpiryDate);
  const proximosExamenesGranAlturaGeografica = toLocalDate(driver.proximosExamenesGranAlturaGeografica);
  const proximaEvaluacionPsicolaboral = toLocalDate(driver.proximaEvaluacionPsicolaboral);


  const formatWhatsAppLink = (phone?: string | null) => {
    if (!phone) return '#';
    let cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.startsWith('569') && cleaned.length === 11) {
       return `https://wa.me/${cleaned}`;
    }
    if (cleaned.length === 9) {
      return `https://wa.me/56${cleaned}`;
    }
    return '#';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col items-start gap-4 sm:flex-row">
           <img
              src={imageUrl}
              alt={driver.fullName}
              className="h-24 w-24 rounded-lg object-cover border"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                target.src = PLACEHOLDER_DRIVER_IMAGE;
              }}
              style={{ width: '96px', height: '96px' }}
            />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <CardTitle className="text-3xl">{driver.fullName}</CardTitle>
              <Badge
                variant="outline"
                className={`text-base ${statusColorClasses[driver.status]}`}
              >
                {driver.status}
              </Badge>
            </div>
            <CardDescription className="mt-1">
              RUT: {driver.rut}
            </CardDescription>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-4">
              <DetailItem icon={Mail} label="Email" value={driver.email} />
              <DetailItem icon={Phone} label="Teléfono" value={driver.phone}>
                 <a href={formatWhatsAppLink(driver.phone)} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:text-green-600 transition-colors">
                    <WhatsAppIcon className="h-5 w-5"/>
                 </a>
              </DetailItem>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Información Personal</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <DetailItem icon={User} label="Sexo" value={driver.sex} />
            <DetailItem icon={Cake} label="Fecha de Nacimiento" value={birthDate} />
            <DetailItem icon={Globe} label="Nacionalidad" value={driver.nationality} />
            <DetailItem icon={Home} label="Dirección" value={driver.address} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Licencias y Exámenes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="mb-2 flex items-center text-sm font-medium text-muted-foreground">
                <FileText className="mr-2 h-4 w-4" />
                Tipos de Licencia
              </h4>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(driver.licenses) && driver.licenses.length > 0 ? (
                  driver.licenses.map((license) => (
                    <Badge key={license} variant="secondary">
                      {license}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    No registra licencias
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
               <DetailItem icon={CalendarDays} label="Vencimiento Licencia" value={licenseExpiryDate} />
               <DetailItem icon={CalendarDays} label="Próximo Examen Ocupacional" value={nextOccupationalExamDate} />
               <DetailItem icon={CalendarDays} label="Próximo Examen Gran Altura" value={proximosExamenesGranAlturaGeografica} />
               <DetailItem icon={CalendarDays} label="Próxima Evaluación Psicolaboral" value={proximaEvaluacionPsicolaboral} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
