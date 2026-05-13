'use client';
import React, { useState, useEffect } from 'react';
import { useFirestore, useStorage } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import type { Vehicle } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FileText, UploadCloud, Loader, AlertTriangle, Download, Trash2, Link as LinkIcon } from 'lucide-react';
import { updateDoc, doc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { uploadFile } from '@/lib/storage';

interface VehicleDocumentUploaderProps {
    title: string;
    description: string;
    vehicle: Vehicle;
    documentType: keyof Vehicle;
    storagePath: string;
    isMultiple?: boolean;
}

export function VehicleDocumentUploader({ title, description, vehicle, documentType, storagePath, isMultiple = false }: VehicleDocumentUploaderProps) {
    const firestore = useFirestore();
    const storage = useStorage();
    const { toast } = useToast();
    
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const documentUrls = vehicle[documentType] as string[] | string | null | undefined;
    const [localFileUrl, setLocalFileUrl] = useState<string | string[] | null | undefined>(documentUrls);

    useEffect(() => {
        setLocalFileUrl(vehicle[documentType] as string[] | string | null | undefined);
    }, [vehicle, documentType]);


    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (isUploading) return;
        const file = event.target.files?.[0] || null;
        setSelectedFile(file);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, selecciona un archivo.' });
            return;
        }
        if (!firestore || !storage) {
            toast({ variant: 'destructive', title: 'Error de Sistema', description: 'Firebase no está disponible.' });
            return;
        }

        setIsUploading(true);
        try {
            const vehicleRef = doc(firestore, 'vehicles', vehicle.id);
            const fullStoragePath = `vehicles/${vehicle.id}/${storagePath}`;
            const downloadUrl = await uploadFile(storage, selectedFile, fullStoragePath, documentType);

            if (isMultiple) {
                await updateDoc(vehicleRef, { [documentType]: arrayUnion(downloadUrl) });
                setLocalFileUrl(prev => Array.isArray(prev) ? [...prev, downloadUrl] : [downloadUrl]);
            } else {
                await updateDoc(vehicleRef, { [documentType]: downloadUrl });
                setLocalFileUrl(downloadUrl);
            }

            toast({ title: 'Archivo Subido', description: `El documento '${title}' se ha actualizado.` });
            setSelectedFile(null);
        } catch (error: any) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Error al Subir', description: error.message || 'No se pudo subir el archivo.' });
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleDelete = async (urlToDelete: string | null = null) => {
        if (!firestore) return;
        
        const vehicleRef = doc(firestore, "vehicles", vehicle.id);
        setIsUploading(true);
        try {
          if (isMultiple && urlToDelete) {
             await updateDoc(vehicleRef, { [documentType]: arrayRemove(urlToDelete) });
             setLocalFileUrl(prev => Array.isArray(prev) ? prev.filter(url => url !== urlToDelete) : null);
          } else {
             await updateDoc(vehicleRef, { [documentType]: null });
             setLocalFileUrl(null);
          }
          toast({ title: 'Archivo Desvinculado', description: `Se ha quitado el documento.`});
        } catch (error) {
          toast({ variant: 'destructive', title: 'Error al desvincular' });
        } finally {
          setIsUploading(false);
        }
    };

    const renderDocumentLinks = () => {
      if (isMultiple) {
        const urls = (localFileUrl || []) as string[];
        return urls.map((url, index) => (
          <div key={index} className="flex items-center justify-between gap-2 text-sm text-green-600 border-b py-1 last:border-b-0">
              <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline truncate">
                  <LinkIcon className="h-4 w-4" />
                  <span className="truncate">Documento {index + 1}</span>
              </a>
              <Button onClick={() => handleDelete(url)} variant="ghost" size="icon" className="h-6 w-6 text-destructive" disabled={isUploading}>
                  <Trash2 className='h-4 w-4' />
              </Button>
          </div>
        ));
      }

      if (typeof localFileUrl === 'string') {
        return (
          <div className="flex items-center justify-between gap-2 text-sm text-green-600">
            <a href={localFileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline truncate">
                <Download className="h-4 w-4" />
                <span className="truncate">Ver / Descargar Documento</span>
            </a>
             <Button onClick={() => handleDelete()} variant="ghost" size="icon" className="h-6 w-6 text-destructive" disabled={isUploading}>
                <Trash2 className='h-4 w-4' />
            </Button>
          </div>
        );
      }
      return null;
    }

    const hasDocuments = Array.isArray(localFileUrl) ? localFileUrl.length > 0 : !!localFileUrl;

    return (
        <Card className='flex flex-col h-full'>
            <CardHeader className='pb-4'>
                <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="h-5 w-5 text-primary" />
                    {title}
                </CardTitle>
                 <CardDescription className="mt-1 text-xs h-8">{description}</CardDescription>
            </CardHeader>
            <CardContent className='flex-grow flex flex-col justify-between space-y-4'>
                 <div className="space-y-2 min-h-[40px]">
                    {hasDocuments && !selectedFile ? renderDocumentLinks() : (
                         !selectedFile && (
                            <div className="flex items-center justify-center gap-1 text-xs text-amber-600 py-2">
                                <AlertTriangle className="h-3 w-3" />
                                <span>Documento pendiente</span>
                            </div>
                        )
                    )}
                </div>

                <div className='space-y-2 pt-2 border-t'>
                    <Input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        className='text-xs'
                        disabled={isUploading}
                    />
                    {selectedFile && <p className="text-xs text-muted-foreground truncate">Seleccionado: {selectedFile.name}</p>}

                    <Button onClick={handleUpload} size="sm" className="w-full" disabled={isUploading || !selectedFile}>
                        {isUploading ? <><Loader className="mr-2 h-4 w-4 animate-spin" />Subiendo...</> : <><UploadCloud className="mr-2 h-4 w-4" /> {isMultiple ? 'Añadir Documento' : 'Subir / Reemplazar'}</>}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
