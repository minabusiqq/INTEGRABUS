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
  Mail,
  FileText,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const statusColorClasses: Record<string, string> = {
  Disponible: 'bg-green-100 text-green-800 border-green-200',
  'En Ruta': 'bg-blue-100 text-blue-800 border-blue-200',
  'Enfermo con licencia médica': 'bg-yellow-100 text-yellow-800 border-yellow-200',
};

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-tight">{label}</p>
        <p className="text-sm font-semibold">{value || 'No especificado'}</p>
      </div>
    </div>
  );
}

export function DriverDetails({ driver }: { driver: Driver }) {
    const toLocalDate = (dateString?: string | null) => {
        if (!dateString || dateString.trim() === '') return 'No especificado';
        try {
            const date = new Date(dateString + 'T00:00:00');
            return format(date, "dd 'de' MMMM, yyyy", { locale: es });
        } catch { return 'Error en fecha'; }
    };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col items-start gap-4 sm:flex-row">
           <img
              src={driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE}
              alt={driver.fullName}
              className="h-24 w-24 rounded-lg object-cover border"
            />
          <div className="flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-2xl">{driver.fullName}</CardTitle>
              <Badge variant="outline" className={statusColorClasses[driver.status] || 'bg-gray-100'}>
                {driver.status}
              </Badge>
            </div>
            <CardDescription>RUT: {driver.rut}</CardDescription>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-4">
              <DetailItem icon={Mail} label="Email" value={driver.email} />
              <DetailItem icon={Phone} label="Teléfono" value={driver.phone} />
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-lg">Información Personal</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <DetailItem icon={User} label="Sexo" value={driver.sex} />
            <DetailItem icon={Cake} label="Fecha de Nacimiento" value={toLocalDate(driver.birthDate)} />
            <DetailItem icon={Home} label="Dirección" value={driver.address} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Licencias y Exámenes</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="mb-2 flex items-center text-xs font-medium text-muted-foreground uppercase">
                <FileText className="mr-2 h-4 w-4" /> Tipos de Licencia
              </h4>
              <div className="flex flex-wrap gap-2">
                {driver.licenses && driver.licenses.length > 0 ? (
                  driver.licenses.map((license) => (
                    <Badge key={license} variant="secondary" className="font-bold">{license}</Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground italic">No registra licencias</span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-4 border-t">
               <DetailItem icon={CalendarDays} label="Vencimiento Licencia" value={toLocalDate(driver.licenseExpiryDate)} />
               <DetailItem icon={ShieldCheck} label="Próximo Ocupacional" value={toLocalDate(driver.nextOccupationalExamDate)} />
               <DetailItem icon={CalendarDays} label="Próximo Gran Altura" value={toLocalDate(driver.proximosExamenesGranAlturaGeografica)} />
               <DetailItem icon={CalendarDays} label="Próxima Ev. Psicolaboral" value={toLocalDate(driver.proximaEvaluacionPsicolaboral)} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
