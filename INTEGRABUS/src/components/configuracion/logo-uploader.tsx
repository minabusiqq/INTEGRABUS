'use client';

import { useState } from 'react';
import { useFirestore, useStorage } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { UploadCloud, Loader } from 'lucide-react';
import { updateDoc, doc } from 'firebase/firestore';
import { uploadFile } from '@/lib/storage';
import Image from 'next/image';
import { INTEGRABUS_LOGO_URL } from '@/lib/constants';

interface LogoUploaderProps {
  logoKey: 'integrabusLogoUrl' | 'minabusLogoUrl';
  title: string;
  description: string;
  currentUrl: string | null;
  onUpdate: () => void;
}

export function LogoUploader({ logoKey, title, description, currentUrl, onUpdate }: LogoUploaderProps) {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const [isUploading, setIsUploading] = useState(false);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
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
      const settingsRef = doc(firestore, 'settings', 'main');
      const downloadUrl = await uploadFile(storage, selectedFile, 'logos', logoKey);

      await updateDoc(settingsRef, { [logoKey]: downloadUrl });
      
      onUpdate();
      toast({ title: 'Logo Actualizado', description: `El ${title} se ha guardado correctamente.` });
      setSelectedFile(null);
    } catch (error: any) {
      console.error(error);
      setPreview(currentUrl); // Revert preview on error
      toast({ variant: 'destructive', title: 'Error al Subir', description: error.message || 'No se pudo subir el logo.' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="w-full h-24 relative bg-muted rounded-md flex items-center justify-center p-2">
            <Image src={preview || INTEGRABUS_LOGO_URL} alt={title} layout="fill" objectFit="contain" />
        </div>
        <Input type="file" accept="image/png, image/jpeg, image/svg+xml, image/webp" onChange={handleFileChange} disabled={isUploading} />
        <Button onClick={handleUpload} className="w-full" disabled={isUploading || !selectedFile}>
          {isUploading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
          Subir y Guardar Logo
        </Button>
      </CardContent>
    </Card>
  );
}
