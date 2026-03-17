'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Vehicle } from '@/lib/types';
import { CalendarIcon, Car, Gauge, Wrench, Star, FileText, StickyNote } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface DetailsTabProps {
  vehicle: Vehicle;
}

const englishStatusToSpanish: Record<string, string> = {
    'Active': 'Disponible',
    'In Route': 'En Ruta',
    'Maintenance': 'En Mantenimiento',
    'Retired': 'De Baja',
};

function DetailItem({ label, value, icon: Icon, children }: { label: string; value?: string | number | null | undefined, icon?: React.ElementType, children?: React.ReactNode }) {
  return (
    <div className='flex items-start gap-3 rounded-lg bg-muted/50 p-3'>
      {Icon && <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />}
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {children || <p className="text-base font-semibold">{value || 'N/A'}</p>}
      </div>
    </div>
  );
}

function DateDetailItem({
  label,
  date,
}: {
  label: string;
  date?: string | null | undefined | { toDate: () => Date };
}) {
  const toLocalDate = (dateInput?: string | null | { toDate: () => Date }): string => {
    if (!dateInput) {
      return 'N/A';
    }

    let d: Date;
    
    if (typeof dateInput === 'object' && dateInput !== null && 'toDate' in dateInput && typeof dateInput.toDate === 'function') {
      d = dateInput.toDate();
    } else if (typeof dateInput === 'string' && dateInput.trim() !== '') {
      const parts = dateInput.split('T')[0].split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; 
        const day = parseInt(parts[2], 10);
        d = new Date(Date.UTC(year, month, day));
      } else {
        d = new Date(dateInput); 
      }
    } else {
      return 'N/A';
    }

    if (isNaN(d.getTime())) {
      return 'N/A';
    }
    
    return format(d, "dd 'de' MMMM, yyyy", { locale: es });
  };

  return (
    <DetailItem 
        label={label} 
        value={toLocalDate(date)}
        icon={CalendarIcon}
    />
  );
}

export function DetailsTab({ vehicle }: DetailsTabProps) {
  const displayStatus = englishStatusToSpanish[vehicle.status] || vehicle.status;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Información del Vehículo</CardTitle>
          <CardDescription>
            Especificaciones principales y números de identificación del vehículo.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Número de Bus" value={vehicle.busNumber} icon={Car} />
          <DetailItem label="Patente" value={vehicle.licensePlate} />
          <DetailItem label="Marca" value={vehicle.make} />
          <DetailItem label="Modelo" value={vehicle.model} />
          <DetailItem label="Año" value={vehicle.year} />
          <DetailItem label="Estado" value={displayStatus} icon={Star} />
          <DetailItem label="Número de Chasis" value={vehicle.chassisNumber} />
          <DetailItem label="Número de Motor" value={vehicle.engineNumber} />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Vencimiento de Documentos</CardTitle>
          <CardDescription>
            Fechas importantes para revisiones y permisos.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DateDetailItem label="Última Rev. Técnica" date={vehicle.lastTechnicalRevisionDate} />
            <DateDetailItem label="Próxima Rev. Técnica" date={vehicle.nextTechnicalRevisionDate} />
            <DateDetailItem label="Último Seguro" date={vehicle.lastInsuranceDate} />
            <DateDetailItem label="Próximo Seguro" date={vehicle.nextInsuranceDate} />
            <DateDetailItem label="Último Permiso Circ." date={vehicle.lastCirculationPermitDate} />
            <DateDetailItem label="Próximo Permiso Circ." date={vehicle.nextCirculationPermitDate} />
        </CardContent>
      </Card>

      {vehicle.customFields && Object.keys(vehicle.customFields).length > 0 && (
        <Card>
            <CardHeader>
                <CardTitle>Información Adicional</CardTitle>
                <CardDescription>Campos personalizados para este vehículo.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {Object.entries(vehicle.customFields).map(([key, value]) => (
                    <DetailItem key={key} label={key} value={value} />
                ))}
            </CardContent>
        </Card>
      )}
    </div>
  );
}
