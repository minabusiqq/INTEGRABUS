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
} from '@/components/ui/card';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { DocumentUploader } from '@/components/drivers/document-uploader';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';

// Definición centralizada de los documentos del conductor.
// Esta lista se genera a partir de las propiedades del tipo `Driver`.
const documentDefinitions = [
    { key: 'photoUrl', title: "Foto de Perfil", description: "Sube la foto del conductor.", storagePath: "profile", isMultiple: false },
    { key: 'licenciaConducirUrl', title: "Licencia de Conducir", description: "Ambos lados en PDF.", storagePath: "documentos", isMultiple: false },
    { key: 'cedulaIdentidadUrl', title: "Cédula de Identidad", description: "Anverso y reverso en PDF.", storagePath: "documentos", isMultiple: false },
    { key: 'hojaDeVidaConductorUrl', title: "Hoja de Vida Conductor", description: "Documento oficial del ministerio.", storagePath: "documentos", isMultiple: false },
    { key: 'certificadoAntecedentesPenalesUrl', title: "Cert. Antecedentes", description: "Para fines especiales.", storagePath: "documentos", isMultiple: false },
    { key: 'cvUrl', title: "Currículum Vitae (CV)", description: "CV actualizado.", storagePath: "documentos", isMultiple: false },
    { key: 'contratoTrabajoUrl', title: "Contrato de Trabajo", description: "Copia del contrato.", storagePath: "documentos", isMultiple: false },
    { key: 'previsionUrl', title: "Cert. Previsión", description: "AFP y Salud.", storagePath: "documentos", isMultiple: false },

    { key: 'informeEvaluacionPreocupacionalUrl', title: "Examen Preocupacional", description: "Informe de evaluación.", storagePath: "examenes", isMultiple: false },
    { key: 'resultadoExamenDrogasUrl', title: "Examen de Drogas", description: "Resultado examen de drogas/alcohol.", storagePath: "examenes", isMultiple: false },
    { key: 'psicosensotecnicoUrl', title: "Examen Psicosensotécnico", description: "Riguroso y/o Básico.", storagePath: "examenes", isMultiple: false },
    { key: 'informeEvaluacionPreocupacionalGranAlturaUrl', title: "Examen Gran Altura", description: "Evaluación para trabajos en altura.", storagePath: "examenes", isMultiple: false },
    { key: 'informeEvaluacionPsicolaboralUrl', title: "Examen Psicolaboral", description: "Informe de la evaluación.", storagePath: "examenes", isMultiple: false },
    
    { key: 'acreditacionTeckUrl', title: "Acreditación TECK", description: "Certificado de acreditación.", storagePath: "acreditaciones", isMultiple: false },
    { key: 'acreditacionCollahuasiUrl', title: "Acreditación Collahuasi", description: "Certificado de acreditación.", storagePath: "acreditaciones", isMultiple: false },
    { key: 'acreditacionQuebradaBlancaUrl', title: "Acreditación Quebrada Blanca", description: "Certificado de acreditación.", storagePath: "acreditaciones", isMultiple: false },
    
    // Cursos divididos por categoría
    { key: 'cursosMutualUrls', title: "Cursos MUTUAL", description: "Certificados de Mutual de Seguridad.", storagePath: "cursos/mutual", isMultiple: true },
    { key: 'cursosCmdicUrls', title: "Cursos CMDIC", description: "Certificados de CMDIC.", storagePath: "cursos/cmdic", isMultiple: true },
    { key: 'cursosTeckUrls', title: "Cursos TECK", description: "Certificados de TECK.", storagePath: "cursos/teck", isMultiple: true },

    // Otros documentos múltiples
    { key: 'licenciasInternasUrls', title: "Licencias Internas", description: "Licencias de conducir internas.", storagePath: "licencias_internas", isMultiple: true },
    { key: 'certificacionesUrls', title: "Certificaciones y Diplomas", description: "Otros títulos y certificaciones.", storagePath: "certificaciones", isMultiple: true },
    { key: 'otrosDocumentosUrls', title: "Otros Documentos", description: "Cualquier otro documento relevante.", storagePath: "otros", isMultiple: true },
] as const;

function LoadingSkeleton() {
  return (
    <PageShell pageTitle="Cargando Archivo Maestro...">
      <Skeleton className="h-24 w-full" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {[...Array(9)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    </PageShell>
  );
}

export default function ArchivoMaestroConductorPage() {
  const params = useParams();
  const router = useRouter();
  const driverId = Array.isArray(params.id) ? params.id[0] : params.id;
  const firestore = useFirestore();

  const driverDocRef = useMemoFirebase(
    () => (firestore && driverId ? doc(firestore, 'drivers', driverId) : null),
    [firestore, driverId]
  );
  
  const { data: driver, isLoading } = useDoc<Driver>(driverDocRef);

  const secondaryActions = (
    <div className='flex items-center gap-2'>
        <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver Atrás
        </Button>
        <Button variant="outline" asChild>
            <Link href="/">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Volver al Panel
            </Link>
        </Button>
    </div>
  );
  
  if (isLoading || !driverId) {
    return <LoadingSkeleton />;
  }

  if (!driver) {
    notFound();
    return null;
  }
  
  const photoSrc = typeof driver.photoUrl === 'string' && driver.photoUrl.length > 0 ? driver.photoUrl : PLACEHOLDER_DRIVER_IMAGE;

  return (
    <PageShell
      pageTitle="Archivo Maestro del Conductor"
      description={`Gestiona todos los documentos asociados a ${driver.fullName}.`}
      secondaryAction={secondaryActions}
    >
        <Card className="mb-6">
            <CardHeader className="flex flex-col sm:flex-row items-start gap-4">
                <div className="h-20 w-20 border rounded-full flex-shrink-0">
                    <img src={photoSrc} alt={driver.fullName} className="h-full w-full object-cover rounded-full" />
                </div>
                <div className="flex-1">
                    <CardTitle className="text-2xl">{driver.fullName}</CardTitle>
                    <CardDescription>RUT: {driver.rut}</CardDescription>
                </div>
            </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
