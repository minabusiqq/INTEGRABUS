'use client';
import { useEffect, useState, useRef } from 'react';
import type { Checklist, ChecklistStatus } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Check, CheckCircle, XCircle, Clock, Loader2, X, Home, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getVehicleDisplayName, cn } from '@/lib/utils';
import { onSnapshot, doc, getFirestore, Timestamp } from 'firebase/firestore';
import { useFirebaseApp } from '@/firebase'; // Importar el hook principal
import { PublicPageShell } from '@/components/public-page-shell';
import Link from 'next/link';
import { generatePrintableChecklistHTML } from './printable-checklist-report';
import { useSettings } from '@/firebase/settings-provider';

const statusInfo: Record<Checklist['status'], {
    icon: React.ElementType,
    color: string,
    text: string,
    description: string,
}> = {
    pending: {
        icon: Clock,
        color: 'text-yellow-600',
        text: 'Pendiente de Aprobación',
        description: 'Tu checklist ha sido enviado y está esperando la revisión de un supervisor.',
    },
    approved: {
        icon: CheckCircle,
        color: 'text-green-600',
        text: 'Aprobado',
        description: '¡Checklist aprobado! Ya puedes iniciar tu faena. Guarda este comprobante.',
    },
    rejected: {
        icon: XCircle,
        color: 'text-red-600',
        text: 'Rechazado',
        description: 'Tu checklist fue rechazado. Revisa las observaciones y contacta a tu supervisor.',
    },
};

const ChecklistItem = ({ label, value, isRisk, isDate }: { label: string; value?: string | number | null | Timestamp, isRisk?: boolean, isDate?: boolean }) => {
    const isYes = value === 'SI';
    const isNo = value === 'NO';
    
    let displayValue: string;
    if (isDate) {
        if (value instanceof Timestamp) {
            displayValue = format(value.toDate(), 'dd/MM/yyyy');
        } else if (typeof value === 'string') {
            try {
                // Handle ISO string or 'YYYY-MM-DD' string
                const date = new Date(value.includes('T') ? value : value + 'T00:00:00');
                if (!isNaN(date.getTime())) {
                    displayValue = format(date, 'dd/MM/yyyy');
                } else {
                    displayValue = "Fecha inválida";
                }
            } catch {
                displayValue = "Fecha inválida";
            }
        } else {
            displayValue = 'N/A';
        }
    } else {
        displayValue = value ? String(value) : 'N/A';
    }
    
    const isText = !isYes && !isNo;

    let badgeClass = 'bg-gray-100 text-gray-800';
    let textClass = 'text-sm text-muted-foreground';

    if (isYes) {
      badgeClass = isRisk ? 'bg-red-100 text-red-800 border-red-200' : 'bg-green-100 text-green-800 border-green-200';
      if(isRisk) textClass = 'text-red-600 font-bold';
    }
    if (isNo) {
      badgeClass = isRisk ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200';
       if(!isRisk) textClass = 'text-red-600 font-bold';
       else textClass = 'text-green-600 font-bold';
    }


    return (
        <div className="flex justify-between items-center py-2 border-b">
            <p className={cn("text-sm", textClass)}>{label}</p>
            {isYes && <Badge className={badgeClass}><Check className='w-4 h-4 mr-1'/> Sí</Badge>}
            {isNo && <Badge className={badgeClass}><X className='w-4 h-4 mr-1'/> No</Badge>}
            {isText && <p className="text-sm font-semibold text-right">{displayValue}</p>}
        </div>
    );
};

const SectionTitle = ({ title }: { title: string }) => (
    <h3 className="text-lg font-semibold mt-6 mb-2 border-b-2 pb-1">{title}</h3>
);

export function ChecklistStatusClient({ checklistId }: { checklistId: string }) {
    const firebaseApp = useFirebaseApp(); // Usar el app de Firebase del proveedor principal
    const { minabusLogoUrl } = useSettings();
    const [checklist, setChecklist] = useState<Checklist | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showApprovedOverlay, setShowApprovedOverlay] = useState(false);
    
    const previousStatusRef = useRef<ChecklistStatus | undefined>(undefined);
    
    const handlePrint = () => {
        if (!checklist) return;

        const htmlContent = generatePrintableChecklistHTML({ checklist, minabusLogoUrl });
        const printWindow = window.open('', '_blank');

        if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.focus();
                printWindow.print();
            }, 500); 
        } else {
            alert('Por favor, activa las ventanas emergentes para poder imprimir el comprobante.');
        }
    };
    
    useEffect(() => {
        if (!checklistId || !firebaseApp) {
            setError("ID de checklist no válido o la conexión con la base de datos no está disponible.");
            setLoading(false);
            return;
        }

        const db = getFirestore(firebaseApp);
        const docRef = doc(db, 'checklists', checklistId);
        setLoading(true);
        
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const updatedData = { id: docSnap.id, ...docSnap.data() } as Checklist;
                
                if (previousStatusRef.current && previousStatusRef.current !== 'approved' && updatedData.status === 'approved') {
                    setShowApprovedOverlay(true);
                    if (navigator.vibrate) {
                        navigator.vibrate([200, 100, 200]);
                    }
                    if ('Notification' in window && Notification.permission === 'granted') {
                        new Notification('✅ AUTORIZADO', {
                            body: 'Checklist aprobado. Puede continuar su viaje.',
                            icon: '/favicon.ico',
                            requireInteraction: true
                        });
                    }
                }

                setChecklist(updatedData);
                previousStatusRef.current = updatedData.status;
                setError(null);
            } else {
                 setError("Checklist no encontrado.");
            }
            setLoading(false);
        }, (err) => {
            console.error("Error en Snapshot:", err);
            setError("Error al cargar el estado del checklist. Verifica tu conexión.");
            setLoading(false);
        });

        return () => unsubscribe();
    }, [checklistId, firebaseApp]);


    if (loading) {
        return (
            <PublicPageShell pageTitle="Cargando Estado del Checklist...">
                <div className='flex flex-col items-center justify-center h-64 space-y-4'>
                    <Loader2 className='h-16 w-16 animate-spin text-primary' />
                    <p className='text-muted-foreground'>Conectando para recibir actualizaciones en tiempo real...</p>
                </div>
            </PublicPageShell>
        );
    }
    
    if (error) {
         return <PublicPageShell pageTitle="Error" description={error} />
    }

    if (!checklist) {
        return <PublicPageShell pageTitle="Checklist no encontrado" description="El enlace puede ser incorrecto o el checklist fue eliminado." />
    }
    
    const currentStatus = statusInfo[checklist.status];
    const StatusIcon = currentStatus.icon;

    if (showApprovedOverlay) {
        return (
            <div className="fixed inset-0 bg-green-500 z-[9999] flex flex-col justify-center items-center text-white text-center p-4 transition-opacity duration-500">
                <h1 className="text-6xl font-bold mb-4 animate-pulse">✅ AUTORIZADO</h1>
                <p className="text-3xl">Checklist APROBADO</p>
                <p className="text-xl mt-2">Puede continuar su viaje</p>
                <Button onClick={() => setShowApprovedOverlay(false)} variant="secondary" className="mt-8 text-lg py-6 px-8">
                    Cerrar y ver comprobante
                </Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-800 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-4xl">
                    <Card className='p-4 sm:p-8'>
                        <CardHeader className='text-center'>
                            <div className="mx-auto mb-4">
                            <StatusIcon className={`h-16 w-16 ${currentStatus.color}`} />
                            </div>
                            <CardTitle className={`text-3xl ${currentStatus.color}`}>{currentStatus.text}</CardTitle>
                            <CardDescription>{currentStatus.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className='text-center'>
                                {checklist.status === 'rejected' && (
                                    <Badge variant="destructive" className='text-base'>Motivo: {checklist.rejectionReason}</Badge>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4 rounded-lg border p-4">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Conductor</p>
                                    <p className="font-semibold">{checklist.driverName}</p>
                                    <p className="text-sm text-muted-foreground">{checklist.driverRut}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Vehículo</p>
                                    <p className="font-semibold">{getVehicleDisplayName(checklist.vehicleBusNumber)}</p>
                                    <p className="text-sm text-muted-foreground">{checklist.vehicleLicensePlate}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Fecha de Envío</p>
                                    <p className="font-semibold">
                                        {checklist.createdAt?.toDate ? format(checklist.createdAt.toDate(), 'dd MMMM yyyy, HH:mm', { locale: es }) : 'N/A'}
                                    </p>
                                </div>
                                {checklist.status === 'approved' && checklist.approvedBy && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Aprobado por</p>
                                        <p className="font-semibold">{checklist.approvedBy}</p>
                                        <p className="text-sm text-muted-foreground">{checklist.approverRut}</p>
                                    </div>
                                )}
                            </div>
                            
                            <Separator className='my-6'/>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2'>
                                <ChecklistItem label="Cliente" value={checklist.contract} />
                                <ChecklistItem label="Fecha de Inicio" value={checklist.startDate} isDate={true} />
                                <ChecklistItem label="Fecha de Término" value={checklist.endDate} isDate={true} />
                                <ChecklistItem label="Nivel Combustible" value={checklist.fuelLevel} />
                                <ChecklistItem label="Nivel AdBlue" value={checklist.adblueLevel} />
                                <ChecklistItem label="Kilometraje" value={checklist.mileage} />
                                <ChecklistItem label="Fecha Última Mantención" value={checklist.lastMaintenanceDate} isDate={true} />
                            </div>

                            <SectionTitle title="Pruebas de Alcohol y Drogas" />
                            <ChecklistItem label="1.- ¿Realizó la prueba de alcohol y drogas al llegar a base de MINABUS?" value={checklist.baseAlcoholTest} />
                            {checklist.baseAlcoholTest === 'SI' && <ChecklistItem label="Resultado Test Base" value={checklist.baseAlcoholTestResult} />}
                            <ChecklistItem label="2.- ¿Realizó el test de alcohol incorporado en el bus o minibus?" value={checklist.busAlcoholTest} />
                            {checklist.busAlcoholTest === 'SI' && <ChecklistItem label="Resultado Test Bus" value={checklist.busAlcoholTestResult} />}

                            <SectionTitle title="A. Documentación e Información General" />
                            <ChecklistItem label="1- Permiso de Circulación" value={checklist.circulationPermit} />
                            <ChecklistItem label="2- Seguro Obligatorio" value={checklist.mandatoryInsurance} />
                            <ChecklistItem label="3- Revisión Técnica" value={checklist.technicalRevision} />
                            <ChecklistItem label="4- Cartón de Recorrido" value={checklist.routeCard} />
                            <ChecklistItem label="5- Registro de Inscripción" value={checklist.registration} />

                            <SectionTitle title="B. Accesorios de Seguridad" />
                            <ChecklistItem label="8- Cinturón de Seguridad Conductor ¿Buen Estado?" value={checklist.driverSeatbelt} />
                            <ChecklistItem label="9- Cinturones de Seguridad de Pasajeros ¿Buen Estado?" value={checklist.passengerSeatbelts} />
                            {checklist.passengerSeatbeltsObservation && <ChecklistItem label="Observación Cinturones" value={checklist.passengerSeatbeltsObservation} />}
                            <ChecklistItem label="10- Tacógrafo ¿Buen Estado?" value={checklist.tachograph} />
                            <ChecklistItem label="11- Tercer Ojo (Somnolencia) ¿Buen Estado?" value={checklist.drowsinessDetector} />
                            <ChecklistItem label="12- Dispositivo Alcoholímetro ¿Buen Estado?" value={checklist.alcoholmeter} />
                            <ChecklistItem label="13- Asientos Anclados ¿Buen Estado?" value={checklist.anchoredSeats} />
                            <ChecklistItem label="14- Extintor Manual ¿Buen Estado y Presente?" value={checklist.fireExtinguisher} />
                            <ChecklistItem label="15- Apoya Brazos ¿Buen Estado?" value={checklist.armrests} />
                            <ChecklistItem label="16- Asiento del Conductor ¿Adecuadas Condiciones?" value={checklist.driverSeatCondition} />
                            
                            <SectionTitle title="C. Sistema Eléctrico" />
                            <ChecklistItem label="17- ¿Luces e Intermitentes Delanteros Buen Estado?" value={checklist.frontLights} />
                            <ChecklistItem label="18- ¿Luces e Intermitentes Traseros Buen Estado?" value={checklist.rearLights} />
                            <ChecklistItem label="19- ¿Alarma de Retroceso Buen Estado?" value={checklist.reverseAlarm} />
                            <ChecklistItem label="20- ¿Cámara de Retroceso Buen Estado?" value={checklist.reverseCamera} />
                            <ChecklistItem label="21- ¿Luces Interiores Pasillos Buen Estado?" value={checklist.interiorLights} />

                            <SectionTitle title="D. Sistema Mecánico" />
                            <ChecklistItem label="22- Dirección (Juego) ¿Buen Estado?" value={checklist.steering} />
                            <ChecklistItem label="23- Limpia Parabrisas ¿Buen Estado?" value={checklist.windshieldWipers} />
                            <ChecklistItem label="24- Frenos (Eficiencia) ¿Buen Estado?" value={checklist.brakes} />
                            <ChecklistItem label="25- Neumáticos ¿Están en buen estado?" value={checklist.tiresGoodCondition} />
                            {checklist.tiresObservation && <ChecklistItem label="Observación Neumáticos" value={checklist.tiresObservation} />}
                            <ChecklistItem label="26- Rueda de Repuesto" value={checklist.spareTire} />

                            <SectionTitle title="E. Estructura" />
                            <ChecklistItem label="27- Parabrisas (¿Obstruye visión?) ¿Buen Estado?" value={checklist.windshield} />
                            <ChecklistItem label="28- ¿Puertas y Cabina Buen Estado?" value={checklist.doorsAndCabin} />

                            <SectionTitle title="F. Check Fatiga y Somnolencia" />
                            <ChecklistItem label="1- ¿Me encuentro en condiciones óptimas para conducir?" value={checklist.fitToDrive} />
                            <ChecklistItem label="2- ¿He ingerido algún fármaco que me impide la conducción?" value={checklist.medication} isRisk={true} />
                            <ChecklistItem label="3- ¿Puedo conducir ya que no he consumido alcohol?" value={checklist.noAlcohol} />
                            <ChecklistItem label="4- ¿Tengo claro a quién informar en caso de presentar síntomas?" value={checklist.knowsWhoToInform} />
                            <ChecklistItem label="5- ¿He descansado mínimo 8 horas?" value={checklist.rested8Hours} />

                            {checklist.observations && (
                                <>
                                <SectionTitle title="Observaciones Generales" />
                                <p className="text-sm p-4 bg-muted rounded-md">{checklist.observations}</p>
                                </>
                            )}
                            {checklist.status === 'pending' && <Loader2 className="mx-auto h-8 w-8 animate-spin text-yellow-500" />}
                        </CardContent>
                    </Card>
                <div className="mt-6 flex flex-col sm:flex-row justify-center sm:justify-end gap-4">
                    <Button asChild variant="outline">
                        <Link href="/checklist">
                            <Home className="mr-2 h-4 w-4" />
                            Volver al Formulario
                        </Link>
                    </Button>
                    <Button onClick={handlePrint}>
                        <Download className="mr-2 h-4 w-4" />
                        Imprimir Comprobante
                    </Button>
                </div>
            </div>
        </div>
    );
}
