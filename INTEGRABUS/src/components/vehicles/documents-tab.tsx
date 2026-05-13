'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Vehicle } from '@/lib/types';
import { FileText, AlertCircle } from 'lucide-react';

interface DocumentsTabProps {
  vehicle: Vehicle;
}

const DocumentRow = ({ label, url }: { label: string, url?: string | null | string[] }) => {
    const hasDocument = Array.isArray(url) ? url.length > 0 : !!url;
    
    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-2">
                    <FileText className={`h-5 w-5 ${hasDocument ? 'text-blue-500' : 'text-muted-foreground'}`} />
                    <span className="font-medium">{label}</span>
                </div>
            </TableCell>
            <TableCell className="text-right">
                {hasDocument ? (
                     <div className="flex items-center justify-end gap-2 text-sm text-green-600">
                        <span>Disponible</span>
                    </div>
                ) : (
                    <div className="flex items-center justify-end gap-2 text-sm text-amber-600">
                        <AlertCircle className="h-4 w-4" />
                        <span>No disponible</span>
                    </div>
                )}
            </TableCell>
        </TableRow>
    )
}

export function DocumentsTab({ vehicle }: DocumentsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado de Documentación</CardTitle>
        <CardDescription>
          Esta es una vista de solo lectura. Para cargar o modificar documentos, dirígete al Archivo Maestro.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre del Documento</TableHead>
                  <TableHead className="text-right">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <DocumentRow label="Revisión Técnica" url={vehicle.technicalRevisionUrl} />
                <DocumentRow label="Permiso de Circulación" url={vehicle.circulationPermitUrl} />
                <DocumentRow label="Seguro Obligatorio (SOAP)" url={vehicle.soapUrl} />
                <DocumentRow label="Decreto Supremo 80 (DS 80)" url={vehicle.ds80Url} />
                <DocumentRow label="Registros de Mantenimiento" url={vehicle.maintenanceUrls} />
                <DocumentRow label="Seguros Adicionales" url={vehicle.additionalInsuranceUrls} />
                <DocumentRow label="Otros Documentos" url={vehicle.otherDocumentsUrls} />
              </TableBody>
            </Table>
          </div>
      </CardContent>
    </Card>
  );
}
