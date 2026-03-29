'use client';
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, History, Loader2, FlaskConical } from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { AlcoholTest, AlcoholTestUploadData } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from 'date-fns';
import { es } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { addAlcoholTestsBatch } from "@/lib/pheobus";
import { useState } from "react";
import * as XLSX from 'xlsx';
import { DailyComplianceChart } from "@/components/control-de-alcohol/DailyComplianceChart";
import { WeeklyComplianceChart } from "@/components/control-de-alcohol/WeeklyComplianceChart";
import { MonthlyComplianceChart } from "@/components/control-de-alcohol/MonthlyComplianceChart";

export default function ControlDeAlcoholPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const alcoholTestsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'alcoholTests'), orderBy('timestamp', 'desc')) : null,
        [firestore]
    );
    const { data: records } = useCollection<AlcoholTest>(alcoholTestsQuery);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) setSelectedFile(file);
    };
    
    const handleProcessFile = async () => {
        if (!selectedFile || !firestore) return;
        setIsProcessing(true);
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const json: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
                const headerIndex = json.findIndex(r => r.includes('Usuario') && r.includes('Fecha'));
                
                if (headerIndex === -1) throw new Error("Formato inválido");

                const header = json[headerIndex];
                const tests: AlcoholTestUploadData[] = json.slice(headerIndex + 1).map(row => {
                    const d = row[header.indexOf('Fecha')];
                    const t = row[header.indexOf('Hora')];
                    const timestamp = new Date(d);
                    const [h, m, s] = String(t).split(':').map(Number);
                    timestamp.setHours(h || 0, m || 0, s || 0);

                    return {
                        driverName: String(row[header.indexOf('Usuario')] || 'N/A'),
                        driverRut: String(row[header.indexOf('Rut')] || 'N/A'),
                        timestamp: timestamp.toISOString(),
                        resultValue: parseFloat(String(row[header.indexOf('Resultado')]).replace(',', '.')) || 0,
                        resultUnit: 'g/L',
                        uploadBatchId: selectedFile.name,
                    };
                });

                await addAlcoholTestsBatch(firestore, tests);
                toast({ title: "Carga Exitosa", description: `${tests.length} registros procesados.` });
                setSelectedFile(null);
            } catch (err: any) {
                toast({ variant: 'destructive', title: "Error al procesar" });
            } finally { setIsProcessing(false); }
        };
        reader.readAsBinaryString(selectedFile);
    };

    return (
        <PageShell pageTitle="Control de Alcohol" description="Gestión de cumplimiento y tests de alcoholemia.">
            <div className="space-y-8 px-4 sm:px-6 lg:px-8 pb-20">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <DailyComplianceChart records={records || []} drivers={[]} />
                    <WeeklyComplianceChart records={records || []} drivers={[]} />
                    <MonthlyComplianceChart records={records || []} drivers={[]} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><UploadCloud /> Cargar Excel</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <input type="file" accept=".xlsx" onChange={handleFileChange} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
                            <Button className="w-full" onClick={handleProcessFile} disabled={isProcessing || !selectedFile}>
                                {isProcessing && <Loader2 className="mr-2 animate-spin" />} Procesar
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader><CardTitle className="flex items-center gap-2"><History /> Historial</CardTitle></CardHeader>
                        <CardContent>
                            <div className="border rounded-lg max-h-96 overflow-auto">
                                <Table>
                                    <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Usuario</TableHead><TableHead>Resultado</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        {records?.map(r => (
                                            <TableRow key={r.id}>
                                                <TableCell>{format(new Date(r.timestamp), 'dd/MM/yy HH:mm')}</TableCell>
                                                <TableCell>{r.driverName}</TableCell>
                                                <TableCell className="font-bold">{r.resultValue} {r.resultUnit}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageShell>
    );
}
