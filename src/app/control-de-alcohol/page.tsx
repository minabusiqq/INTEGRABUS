'use client';
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, FileText, History, Trash2, Loader2 } from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where } from "firebase/firestore";
import type { AlcoholTest, AlcoholTestUploadData, Driver, ServiceSchedule } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import { es } from "date-fns/locale";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from "@/hooks/use-toast";
import { deleteAlcoholTest, addAlcoholTestsBatch } from "@/lib/pheobus";
import { useState, useEffect } from "react";
import * as XLSX from 'xlsx';
import { DriverComplianceDashboard } from "@/components/control-de-alcohol/DriverComplianceDashboard";
import { StaffComplianceDashboard } from "@/components/control-de-alcohol/StaffComplianceDashboard";
import { AbsenceForm } from "@/components/control-de-alcohol/AbsenceForm";
import { DailyComplianceChart } from "@/components/control-de-alcohol/DailyComplianceChart";
import { WeeklyComplianceChart } from "@/components/control-de-alcohol/WeeklyComplianceChart";
import { MonthlyComplianceChart } from "@/components/control-de-alcohol/MonthlyComplianceChart";


const initialAdministrativeStaff: any[] = [
    { name: 'Jose Luis Tobar', rut: '13998717-9' },
    { name: 'Oliver Rojas', rut: '15694418-1' },
    { name: 'Felipe Acosta', rut: '18006825-2' },
    { name: 'Alejandro Ocaranza', rut: 'S/I' },
];

const initialInterns: any[] = [
    { name: 'Matias Valenzuela', rut: '21371739-1' },
];

function LoadingSkeleton() {
    return (
        <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <Skeleton className="h-64 w-full" />
                 <Skeleton className="h-64 w-full lg:col-span-2" />
            </div>
             <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
    );
}

export default function ControlDeAlcoholPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [interns, setInterns] = useState<any[]>(initialInterns);
    
    // State for absence form dialog
    const [absenceFormOpen, setAbsenceFormOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
    const [refreshAbsences, setRefreshAbsences] = useState(0);
    const [today, setToday] = useState('');

    useEffect(() => {
        setToday(format(new Date(), 'yyyy-MM-dd'));
    }, []);

    const alcoholTestsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'alcoholTests'), orderBy('timestamp', 'desc')) : null,
        [firestore]
    );
    const { data: records, isLoading: isLoadingTests } = useCollection<AlcoholTest>(alcoholTestsQuery);

    const driversQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'drivers')) : null,
        [firestore]
    );
    const { data: drivers, isLoading: isLoadingDrivers } = useCollection<Driver>(driversQuery);

    const schedulesQuery = useMemoFirebase(
        () => (firestore && today) ? query(collection(firestore, 'schedules'), where('date', '==', today)) : null,
        [firestore, today]
    );
    const { data: schedules, isLoading: isLoadingSchedules } = useCollection<ServiceSchedule>(schedulesQuery);

    const isLoading = isLoadingTests || isLoadingDrivers || isLoadingSchedules;

    const handleOpenAbsenceForm = (staff: { name: string, rut: string }) => {
        setSelectedStaff(staff);
        setAbsenceFormOpen(true);
    };
    
    const handleDeleteIntern = (rut: string) => {
        setInterns(prev => prev.filter(p => p.rut !== rut));
        toast({ title: 'Practicante Eliminado', description: 'El practicante ha sido removido de la lista de seguimiento.' });
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    };
    
    const handleProcessFile = async () => {
        if (!selectedFile || !firestore) {
            toast({ variant: 'destructive', title: "Error", description: "Por favor, selecciona un archivo primero." });
            return;
        }

        setIsProcessing(true);
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                
                const json: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                const headerRowIndex = json.findIndex(row => 
                    row.includes('Faena') && row.includes('Usuario') && row.includes('Fecha') && row.includes('Hora')
                );

                if (headerRowIndex === -1) {
                    throw new Error("No se encontró la fila de encabezado. Asegúrate de que el archivo es correcto y contiene las columnas 'Faena', 'Usuario', 'Fecha' y 'Hora'.");
                }

                const header = json[headerRowIndex];
                const dateIndex = header.indexOf('Fecha');
                const timeIndex = header.indexOf('Hora');
                
                const dataRows = json.slice(headerRowIndex + 1);

                const testsToUpload = dataRows.reduce((acc: AlcoholTestUploadData[], row: any[], index: number) => {
                    if (row.every(cell => cell === undefined || cell === null || cell === '')) {
                        return acc; // Skip empty rows
                    }

                    const rowData: any = {};
                    header.forEach((col: any, colIndex: number) => {
                       rowData[col] = row[colIndex];
                    });
                    
                    const dateValue = row[dateIndex];
                    const timeValue = row[timeIndex];

                    if (!(dateValue instanceof Date) || typeof timeValue !== 'string') {
                         console.warn(`Fila ${'headerRowIndex + index + 2'} ignorada: Fecha u hora no son del tipo esperado.`);
                         return acc;
                    }

                    const timeParts = timeValue.split(':');
                    if (timeParts.length < 2) { // Allow for HH:mm or HH:mm:ss
                        console.warn(`Fila ${'headerRowIndex + index + 2'} ignorada: Formato de hora inválido. Se recibió "${timeValue}"`);
                        return acc;
                    }

                    const hours = parseInt(timeParts[0], 10);
                    const minutes = parseInt(timeParts[1], 10);
                    const seconds = timeParts.length > 2 ? parseInt(timeParts[2], 10) : 0;

                    if (isNaN(hours) || isNaN(minutes) || isNaN(seconds)) {
                        console.warn(`Fila ${'headerRowIndex + index + 2'} ignorada: Componentes de hora inválidos.`);
                        return acc;
                    }

                    const finalDate = new Date(dateValue);
                    finalDate.setHours(hours, minutes, seconds);

                    if (isNaN(finalDate.getTime())) {
                        console.warn(`Fila ${'headerRowIndex + index + 2'} ignorada: Fecha/hora final inválida.`);
                        return acc;
                    }
                    
                    const timestampISO = finalDate.toISOString();
                    const resultValueString = (rowData['Resultado'] || '0').toString().replace(',', '.').replace(' g/L', '');

                    acc.push({
                        driverName: rowData['Usuario'] || 'N/A',
                        driverRut: String(rowData['Rut']) || 'N/A',
                        timestamp: timestampISO,
                        resultValue: parseFloat(resultValueString) || 0,
                        resultUnit: 'g/L',
                        deviceName: rowData['Modelo'] || 'N/A',
                        deviceSerial: rowData['Serie'] || 'N/A',
                        location: rowData['Faena'] || 'N/A',
                        uploadBatchId: selectedFile.name,
                    });
                    
                    return acc;
                }, []);
                
                if(testsToUpload.length === 0){
                   throw new Error("No se encontraron registros de datos válidos después del encabezado.");
                }

                await addAlcoholTestsBatch(firestore, testsToUpload);
                toast({
                    title: "Carga Exitosa",
                    description: `Se han procesado y guardado ${testsToUpload.length} registros.`
                });
                setSelectedFile(null);

            } catch (error: any) {
                console.error("Error procesando el archivo:", error);
                toast({
                    variant: 'destructive',
                    title: "Error al Procesar Archivo",
                    description: error.message || "Asegúrate de que el archivo tenga el formato correcto y las columnas esperadas.",
                });
            } finally {
                setIsProcessing(false);
            }
        };
        reader.readAsBinaryString(selectedFile);
    };

    const handleDelete = async (recordId: string) => {
        if (!firestore) return;
        try {
            await deleteAlcoholTest(firestore, recordId);
            toast({ title: "Registro Eliminado", description: "El test de alcoholemia ha sido eliminado." });
        } catch(error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar el registro." });
        }
    };


    return (
        <PageShell
            pageTitle="Control de Alcohol: Carga y Cumplimiento"
            description="Carga y visualiza los registros de alcoholemia y monitorea el cumplimiento."
        >
            <div className="space-y-8">
                 {isLoading ? (
                    <LoadingSkeleton />
                ) : (
                    <>
                        <DriverComplianceDashboard
                            schedules={schedules || []}
                            records={records || []}
                            drivers={drivers || []}
                            onJustify={(driver) => handleOpenAbsenceForm({ name: driver.fullName, rut: driver.rut })}
                        />
                        <StaffComplianceDashboard 
                            title="Cumplimiento del Personal Administrativo"
                            staff={initialAdministrativeStaff}
                            records={records || []}
                            showDelete={false}
                            onJustify={handleOpenAbsenceForm}
                        />
                         <StaffComplianceDashboard 
                            title="Cumplimiento de Practicantes"
                            staff={interns}
                            records={records || []}
                            onDeleteStaff={handleDeleteIntern}
                            showDelete={true}
                            onJustify={handleOpenAbsenceForm}
                        />
                         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                             <DailyComplianceChart records={records || []} drivers={drivers || []} />
                             <WeeklyComplianceChart records={records || []} drivers={drivers || []} />
                        </div>
                        <MonthlyComplianceChart records={records || []} drivers={drivers || []} />
                    </>
                )}


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <UploadCloud className="h-6 w-6 text-primary" />
                                    Cargar Archivo Excel
                                </CardTitle>
                                <CardDescription>
                                    Sube el archivo .xlsx exportado desde Pheobus para registrar los tests de alcoholemia.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-center w-full">
                                    <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                                            <FileText className="w-10 h-10 mb-3 text-muted-foreground" />
                                            {selectedFile ? (
                                                <p className="font-semibold text-primary">{selectedFile.name}</p>
                                            ) : (
                                                <>
                                                    <p className="mb-2 text-sm text-muted-foreground">
                                                        <span className="font-semibold">Haz clic para buscar</span> o arrastra y suelta
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">Solo archivos .XLSX</p>
                                                </>
                                            )}
                                        </div>
                                        <input id="file-upload" type="file" className="hidden" accept=".xlsx,.xls" onChange={handleFileChange} />
                                    </label>
                                </div>
                                <Button className="w-full" onClick={handleProcessFile} disabled={isProcessing || !selectedFile}>
                                    {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Procesar Archivo
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <History className="h-6 w-6 text-primary" />
                                    Historial de Registros
                                </CardTitle>
                                <CardDescription>
                                    Visualiza todos los registros importados.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {isLoading ? (
                                    <Skeleton className="h-64 w-full" />
                                ) : (
                                    <div className="border rounded-lg overflow-x-auto max-h-[60vh]">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Fecha y Hora</TableHead>
                                                    <TableHead>Conductor</TableHead>
                                                    <TableHead>Resultado</TableHead>
                                                    <TableHead className="text-right">Acciones</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                            {records && records.length > 0 ? (
                                                records.map(record => (
                                                    <TableRow key={record.id}>
                                                        <TableCell className="whitespace-nowrap">{record.timestamp ? format(new Date(record.timestamp), 'dd/MM/yyyy HH:mm', { locale: es }) : 'N/A'}</TableCell>
                                                        <TableCell>{record.driverName} ({record.driverRut})</TableCell>
                                                        <TableCell>{record.resultValue} {record.resultUnit}</TableCell>
                                                        <TableCell className="text-right">
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>¿Confirmas la eliminación?</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Esta acción no se puede deshacer. El registro del test para <strong>{record.driverName}</strong> del <strong>{record.timestamp ? format(new Date(record.timestamp), 'dd/MM/yyyy') : ''}</strong> será eliminado permanentemente.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={() => handleDelete(record.id)}>Sí, Eliminar</AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="h-24 text-center">
                                                        No hay registros de alcoholemia importados aún.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
                <AbsenceForm 
                    open={absenceFormOpen}
                    onOpenChange={setAbsenceFormOpen}
                    staffMember={selectedStaff}
                    onAbsenceAdded={() => setRefreshAbsences(k => k + 1)}
                />
            </div>
        </PageShell>
    );
}
  