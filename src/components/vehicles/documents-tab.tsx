'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Vehicle } from '@/lib/types';
import { FileText, Download, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface DocumentsTabProps {
  vehicle: Vehicle;
}


const DocumentRow = ({ label, url }: { label: string, url?: string | null }) => {

    const handleViewFile = (event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        if (url) {
            window.open(url, '_blank');
        }
    };
    
    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-red-500" />
                    <span className="font-medium">{label}</span>
                </div>
            </TableCell>
            <TableCell className="text-right">
                {url ? (
                    <Button asChild variant="outline" size="sm">
                        <a href={url} onClick={handleViewFile} className="cursor-pointer">
                            <Download className="mr-2 h-4 w-4" />
                            Ver / Descargar
                        </a>
                    </Button>
                ) : (
                    <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span>No disponible</span>
                    </div>
                )}
            </TableCell>
        </TableRow>
    )
}

const MultiDocumentRow = ({ label, urls }: { label: string, urls?: string[] | null }) => {
    
    const handleViewFile = (event: React.MouseEvent<HTMLAnchorElement>, url: string) => {
        event.preventDefault();
        window.open(url, '_blank');
    };
    
    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-red-500" />
                    <span className="font-medium">{label}</span>
                </div>
            </TableCell>
            <TableCell className="text-right">
                {urls && urls.length > 0 ? (
                    <div className='flex flex-wrap gap-2 justify-end'>
                        {urls.map((url, index) => (
                             <Button asChild variant="outline" size="sm" key={index}>
                                <a href={url} onClick={(e) => handleViewFile(e, url)} className="cursor-pointer">
                                    <Download className="mr-2 h-4 w-4" />
                                    Archivo {index + 1}
                                </a>
                            </Button>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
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
        <CardTitle>Documentos del Vehículo</CardTitle>
        <CardDescription>
          Visualiza y descarga los documentos importantes del vehículo. Puedes reemplazarlos desde el
          <Link href={`/archivo-maestro/vehiculos/${vehicle.id}`} className="text-primary hover:underline ml-1">expediente digital</Link>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre del Documento</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <DocumentRow label="Revisión Técnica" url={vehicle.technicalRevisionUrl} />
                <DocumentRow label="Permiso de Circulación" url={vehicle.circulationPermitUrl} />
                <DocumentRow label="Seguro Obligatorio (SOAP)" url={vehicle.soapUrl} />
                <DocumentRow label="Decreto Supremo 80 (DS 80)" url={vehicle.ds80Url} />
                <MultiDocumentRow label="Mantenimientos" urls={vehicle.maintenanceUrls} />
                <MultiDocumentRow label="Seguros Adicionales" urls={vehicle.additionalInsuranceUrls} />
                <MultiDocumentRow label="Otros Documentos" urls={vehicle.otherDocumentsUrls} />
              </TableBody>
            </Table>
          </div>
      </CardContent>
    </Card>
  );
}
