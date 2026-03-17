'use client';
import { useState, useEffect } from 'react';
import type { Novedad } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useFirestore, useStorage, useUser } from '@/firebase';
import { updateNovedad } from '@/lib/novedades';
import { useToast } from '@/hooks/use-toast';
import { Loader, Send, FileUp, CheckCircle, Hammer, Briefcase } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { Input } from '../ui/input';
import { uploadFile } from '@/lib/storage';
import { MaintenanceOTForm } from '../maintenance/maintenance-ot-form';

const PanelSection = ({ title, description, children }: { title: string, description?: string, children: React.ReactNode }) => (
    <Card className="bg-muted/50">
        <CardHeader className="pb-4">
            <CardTitle className="text-base">{title}</CardTitle>
            {description && <CardDescription className="text-xs">{description}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
    </Card>
);

const DocumentUploader = ({ onUpload, docType, novedadId }: { onUpload: (url: string) => void, docType: 'investigationDocs' | 'planDeAccionDocs' | 'informeTallerDocUrl', novedadId: string }) => {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const storage = useStorage();
    const firestore = useFirestore();
    const { toast } = useToast();

    const handleUpload = async () => {
        if (!file || !storage || !firestore) return;
        setIsUploading(true);
        try {
            const path = `novedades/${novedadId}/${docType}`;
            const downloadUrl = await uploadFile(storage, file, path, docType);
            
            const docRef = doc(firestore, 'novedades', novedadId);
            const isArrayField = docType === 'investigationDocs' || docType === 'planDeAccionDocs';

            await updateDoc(docRef, {
                [docType]: isArrayField ? arrayUnion(downloadUrl) : downloadUrl,
            });

            toast({ title: "Documento subido con éxito" });
            setFile(null);
            onUpload(downloadUrl);
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error al subir", description: error.message });
        } finally {
            setIsUploading(false);
        }
    };
    
    return (
        <div className="space-y-2 rounded-md border p-4">
            <p className="text-sm font-medium">Adjuntar Documento</p>
            <Input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} disabled={isUploading} />
            <Button onClick={handleUpload} disabled={!file || isUploading} className="w-full">
                {isUploading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}
                Subir Archivo
            </Button>
        </div>
    );
};

export function NovedadActionPanel({ novedad }: { novedad: Novedad }) {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [notes, setNotes] = useState('');
    const [localNovedad, setLocalNovedad] = useState(novedad);
    const [isOtFormOpen, setIsOtFormOpen] = useState(false);

    useEffect(() => {
        setLocalNovedad(novedad);
    }, [novedad]);

    const handleDocumentUploaded = (docType: keyof Novedad, url: string) => {
        setLocalNovedad(prev => {
            const isArrayField = docType === 'investigationDocs' || docType === 'planDeAccionDocs';
            if (isArrayField) {
                const existingDocs = (prev[docType] as string[] | undefined) || [];
                return { ...prev, [docType]: [...existingDocs, url] };
            } else {
                return { ...prev, [docType]: url };
            }
        });
    };

    const handleAction = async (newStatus: Novedad['status'], historyNotes: string, updateData: Partial<Novedad> = {}) => {
        if (!firestore || !user) return;
        setIsLoading(true);
        try {
            await updateNovedad(firestore, novedad.id, { ...updateData, status: newStatus }, user.uid, historyNotes);
            toast({ title: "Estado actualizado", description: `El caso ahora está en estado: ${newStatus}` });
            setNotes('');
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error", description: error.message });
        } finally {
            setIsLoading(false);
        }
    };
    
    if (localNovedad.status === 'cerrado') {
        return (
            <PanelSection title="Caso Cerrado">
                <div className="text-center text-muted-foreground p-4">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                    <p className="mt-2 font-semibold">Esta novedad ha sido resuelta y cerrada.</p>
                </div>
            </PanelSection>
        );
    }
    
    const renderContent = () => {
        switch (localNovedad.status) {
            case 'alerta_roja':
                return (
                     <Button onClick={() => handleAction('investigacion', 'Se inicia la investigación del incidente.')} disabled={isLoading} className="w-full">
                         {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Briefcase className="mr-2 h-4 w-4" />}
                        Iniciar Investigación
                    </Button>
                );
            case 'investigacion':
                 return (
                    <div className="space-y-4">
                        <DocumentUploader onUpload={(url) => handleDocumentUploaded('investigationDocs', url)} docType="investigationDocs" novedadId={localNovedad.id} />
                        <Button onClick={() => handleAction('plan_de_accion', 'Investigación finalizada, se pasa a plan de acción.')} disabled={isLoading || !localNovedad.investigationDocs?.length} className="w-full">
                             {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                            Finalizar Investigación
                        </Button>
                    </div>
                );
            case 'plan_de_accion':
            case 'alerta_amarilla':
                 return (
                    <div className="space-y-4">
                        <Textarea placeholder="Describe el plan de acción..." value={notes} onChange={(e) => setNotes(e.target.value)} />
                        <DocumentUploader onUpload={(url) => handleDocumentUploaded('planDeAccionDocs', url)} docType="planDeAccionDocs" novedadId={localNovedad.id} />
                        <Button onClick={() => handleAction('cerrado', notes || 'Plan de acción ejecutado.', { planDeAccionDocs: [notes] })} disabled={isLoading || !notes} className="w-full">
                            {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                            Ejecutar y Cerrar Caso
                        </Button>
                    </div>
                );
            case 'registro_de_falla':
                return (
                    <>
                        <Button onClick={() => setIsOtFormOpen(true)} disabled={isLoading} className="w-full">
                            {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Hammer className="mr-2 h-4 w-4" />}
                            Crear Orden de Trabajo
                        </Button>
                        <MaintenanceOTForm 
                            novedad={novedad}
                            open={isOtFormOpen}
                            onOpenChange={setIsOtFormOpen}
                            onOTCreated={() => handleAction('orden_de_trabajo', 'Orden de trabajo creada y enviada a taller.')}
                        />
                    </>
                );
            case 'orden_de_trabajo':
                return (
                    <div className="space-y-4">
                         <DocumentUploader onUpload={(url) => handleDocumentUploaded('informeTallerDocUrl', url)} docType="informeTallerDocUrl" novedadId={localNovedad.id} />
                        <Button onClick={() => handleAction('cerrado', 'Mantenimiento finalizado y caso cerrado.')} disabled={isLoading || !localNovedad.informeTallerDocUrl} className="w-full">
                            {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                            Cerrar Caso
                        </Button>
                    </div>
                );
            default:
                return <p>Estado desconocido.</p>;
        }
    };
    
    return (
        <PanelSection title="Panel de Acción">
            {renderContent()}
        </PanelSection>
    );
}
