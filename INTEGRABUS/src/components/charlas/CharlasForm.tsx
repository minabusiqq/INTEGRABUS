
'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useStorage } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Loader, PlusCircle, Trash2, UploadCloud } from 'lucide-react';
import type { Talk, Driver } from '@/lib/types';
import { addTalk } from '@/lib/talks';
import { Timestamp } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { uploadFile } from '@/lib/storage';

const participantSchema = z.object({
  name: z.string().min(1, "Nombre requerido"),
  rut: z.string().min(1, "RUT requerido"),
});

const formSchema = z.object({
  date: z.date({ required_error: "La fecha es requerida." }),
  topic: z.string().min(1, "El tema es requerido."),
  presenter: z.string().min(1, "El presentador es requerido."),
  participants: z.array(participantSchema).min(1, "Debe haber al menos un participante."),
});

type CharlasFormValues = z.infer<typeof formSchema>;

interface CharlasFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  drivers: Driver[];
}

export function CharlasForm({ open, onOpenChange, drivers }: CharlasFormProps) {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [signatureFile, setSignatureFile] = useState<File | null>(null);

  const form = useForm<CharlasFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: undefined,
      topic: '',
      presenter: '',
      participants: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "participants",
  });
  
  useEffect(() => {
    if(open) {
      form.reset({
        date: undefined,
        topic: '',
        presenter: '',
        participants: [],
      });
      // Set value on the client to avoid hydration mismatch
      form.setValue('date', new Date());
      setSignatureFile(null);
    }
  }, [open, form]);

  const onSubmit = async (values: CharlasFormValues) => {
    if (!firestore || !storage) {
        toast({ variant: 'destructive', title: 'Error', description: 'Sistema no disponible.' });
        return;
    }
    
    let signatureSheetUrl: string | null = null;
    if (signatureFile) {
        try {
            signatureSheetUrl = await uploadFile(storage, signatureFile, `talks/${Date.now()}`, 'signature');
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error de subida', description: 'No se pudo subir el archivo de firmas.' });
            return;
        }
    }
    
    const talkData = {
        ...values,
        date: Timestamp.fromDate(values.date),
    };

    try {
        await addTalk(firestore, talkData, signatureSheetUrl);
        toast({ title: 'Éxito', description: 'La charla ha sido registrada.' });
        onOpenChange(false);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader><DialogTitle>Registrar Nueva Charla</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
            <FormField control={form.control} name="date" render={({ field }) => ( <FormItem><FormLabel>Fecha</FormLabel><FormControl><Input type="datetime-local" value={field.value ? field.value.toISOString().substring(0, 16) : ''} onChange={e => field.onChange(new Date(e.target.value))}/></FormControl><FormMessage /></FormItem> )} />
            <FormField control={form.control} name="topic" render={({ field }) => ( <FormItem><FormLabel>Tema</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
            <FormField control={form.control} name="presenter" render={({ field }) => ( <FormItem><FormLabel>Realizada por</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
            
            <div>
              <FormLabel>Participantes</FormLabel>
              <div className="space-y-2 mt-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <FormField control={form.control} name={`participants.${index}.name`} render={({ field }) => ( <FormItem className="flex-1"><FormControl><Input placeholder="Nombre Completo" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name={`participants.${index}.rut`} render={({ field }) => ( <FormItem className="flex-1"><FormControl><Input placeholder="RUT" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                ))}
              </div>
               <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ name: '', rut: '' })}><PlusCircle className="mr-2 h-4 w-4" />Añadir Participante</Button>
            </div>
            
            <FormItem>
                <FormLabel>Registro de Firmas (PDF o Imagen)</FormLabel>
                <FormControl><Input type="file" accept="application/pdf,image/*" onChange={e => setSignatureFile(e.target.files?.[0] || null)} /></FormControl>
                <FormMessage />
            </FormItem>

            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Charla
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
