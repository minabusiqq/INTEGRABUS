
'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, notFound, useRouter } from 'next/navigation';
import type { Driver } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { ArrowLeft, LayoutDashboard, DownloadCloud, FileArchive, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { DocumentUploader } from '@/components/drivers/document-uploader';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';
import { downloadAllDriverDocs } from '@/lib/drivers';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const documentDefinitions = [
    { key: 'photoUrl', title: "Foto de Perfil", description: "Sube la foto del conductor.", storagePath: "profile", isMultiple: false },
    { key: 'cedulaIdentidadUrl', title: "Cédula de Identidad", description: "Anverso y reverso en PDF.", storagePath: "documentos", isMultiple: false },
    { key: 'hojaDeVidaConductorUrl', title: "Hoja de Vida Conductor", description: "Documento oficial del ministerio.", storagePath: "documentos", isMultiple: false },
    { key: 'certificadoAntecedentesPenalesUrl', title: "Cert. Antecedentes", description: "Para fines especiales.", storagePath: "documentos", isMultiple: false },
    { key: 'cvUrl', title: "Currículum Vitae (CV)", description: "CV actualizado.", storagePath: "documentos", isMultiple: false },
    { key: 'contratoTrabajoUrl', title: "Contrato de Trabajo", description: "Copia del contrato.", storagePath: "documentos", isMultiple: false },
    { key: 'previsionUrl', title: "Cert. Previsión", description: "AFP y Salud.", storagePath: "documentos", isMultiple: false },
    
    { key: 'acreditacionTeckUrl', title: "Acreditación TECK", description: "Certificado de acreditación.", storagePath: "acreditaciones", isMultiple: false },
    { key: 'acreditacionCollahuasiUrl', title: "Acreditación Collahuasi", description: "Certificado de acreditación.", storagePath: "acreditaciones", isMultiple: false },
    { key: 'acreditacionQuebradaBlancaUrl', title: "Acreditación Quebrada Blanca", description: "Certificado de acreditación.", storagePath: "acreditaciones", isMultiple: false },
    
    { key: 'cursosMutualUrls', title: "Cursos MUTUAL", description: "Certificados de Mutual de Seguridad.", storagePath: "cursos/mutual", isMultiple: true },
    { key: 'cursosCmdicUrls', title: "Cursos CMDIC", description: "Certificados de CMDIC.", storagePath: "cursos/cmdic", isMultiple: true },
    { key: 'cursosTeckUrls', title: "Cursos TECK", description: "Certificados de TECK.", storagePath: "cursos/teck", isMultiple: true },

    { key: 'licenciasInternasUrls', title: "Licencias Internas", description: "Licencias de conducir internas.", storagePath: "licencias_internas", isMultiple: true },
    { key: 'certificacionesUrls', title: "Certificaciones y Diplomas", description: "Otros títulos y certificaciones.", storagePath: "certificaciones", isMultiple: true },
    { key: 'otrosDocumentosUrls', title: "Otros Documentos", description: "Cualquier otro documento relevante.", storagePath: "otros", isMultiple: true },
] as const;

export default function ArchivoMaestroConductorPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  
  // REGLA CRITICA: Casting ID a String
  const driverId = String(Array.isArray(params.id) ? params.id[0] : params.id || "");
  const firestore = useFirestore();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId !== "" ? doc(firestore, 'drivers', driverId) : null),
    [firestore, driverId]
  );
  
  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  const handleDownloadAll = async () => {
      if (!driver) return;
      setIsDownloading(true);
      toast({ title: "Iniciando descarga masiva...", description: "El navegador podría pedir permisos para múltiples descargas." });
      try {
          await downloadAllDriverDocs(driver);
          toast({ title: "Descarga completada" });
      } catch (e: any) {
          toast({ variant: "destructive", title: "Error", description: e.message });
      } finally {
          setIsDownloading(false);
      }
  }

  if (isLoading || !driverId) {
    return (
        <PageShell pageTitle="Cargando expediente...">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6"><Skeleton className="h-64 col-span-full" /></div>
        </PageShell>
    );
  }

  if (!driver) return notFound();
  
  const photoSrc = driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE;

  return (
    <PageShell
      pageTitle="Archivo Maestro del Conductor"
      description={`Gestión documental total para ${driver.fullName}.`}
      secondaryAction={
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Volver</Button>
            <Button variant="outline" asChild><Link href="/"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel</Link></Button>
        </div>
      }
    >
        <Card className="mb-6 border-t-4 border-t-primary overflow-hidden shadow-xl">
            <CardHeader className="flex flex-col sm:flex-row items-center gap-6 p-8 bg-muted/5">
                <div className="h-32 w-32 border-4 border-white shadow-lg rounded-full flex-shrink-0 overflow-hidden">
                    <img src={photoSrc} alt={driver.fullName} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                    <CardTitle className="text-3xl font-black uppercase tracking-tight text-primary">{driver.fullName}</CardTitle>
                    <CardDescription className="text-lg font-bold">RUT: {driver.rut}</CardDescription>
                    <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-3">
                        <Button 
                            onClick={handleDownloadAll} 
                            disabled={isDownloading}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black h-12 px-8 uppercase tracking-widest shadow-lg"
                        >
                            {isDownloading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : <DownloadCloud className="mr-2 h-5 w-5" />}
                            Descargar Todo el Expediente (.zip)
                        </Button>
                    </div>
                </div>
            </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            {documentDefinitions.map(({ key, title, description, storagePath, isMultiple }) => (
                <DocumentUploader
                    key={key}
                    title={title}
                    description={description}
                    driver={driver}
                    documentType={key as keyof Driver}
                    storagePath={storagePath}
                    isMultiple={isMultiple}
                />
            ))}
        </div>
    </PageShell>
  );
}
