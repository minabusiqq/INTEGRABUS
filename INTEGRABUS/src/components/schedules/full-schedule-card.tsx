'use client';
import type { ServiceSchedule, Vehicle } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { MoreHorizontal, Edit, CheckCircle, Play, Ban, Printer, Route, Truck, User, Dot, Trash2, Clock, Calendar as CalendarIcon, MapPin } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "../ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { generatePrintableScheduleHTML } from "./printable-schedule-report";
import { getVehicleDisplayName } from "@/lib/utils";
import { Separator } from '../ui/separator';
import { useSettings } from "@/firebase/settings-provider";

const statusStyles: Record<ServiceSchedule['status'], string> = {
    Programado: 'bg-blue-100 text-blue-800 border-blue-200',
    Confirmado: 'bg-green-100 text-green-800 border-green-200',
    'En Curso': 'bg-yellow-100 text-yellow-800 border-yellow-200 animate-pulse',
    'En Ruta': 'bg-orange-100 text-orange-800 border-orange-200 animate-pulse',
    Retrasado: 'bg-red-100 text-red-800 border-red-200',
    Completado: 'bg-gray-100 text-gray-800 border-gray-200',
    Cancelado: 'bg-red-200 text-red-900 border-red-300',
};

const DetailItem = ({ icon: Icon, label, value, isBlock }: { icon: React.ElementType, label: string, value: string, isBlock?: boolean }) => (
    <div className={`flex items-start gap-2 text-sm ${isBlock ? 'flex-col items-start' : ''}`}>
        <Icon className="h-4 w-4 text-muted-foreground mt-0.5" />
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-medium whitespace-pre-wrap">{value}</p>
        </div>
    </div>
);

export function FullScheduleCard({ schedule, driverMap, vehicleMap, onEdit, onStatusUpdate, onCancel, onDelete }: { 
    schedule: ServiceSchedule & { displayStatus: ServiceSchedule['status'] };
    driverMap: Map<string, string>;
    vehicleMap: Map<string, Vehicle | undefined>;
    onEdit: (schedule: ServiceSchedule) => void;
    onStatusUpdate: (scheduleId: string, status: ServiceSchedule['status']) => void;
    onCancel: (schedule: ServiceSchedule) => void;
    onDelete: (schedule: ServiceSchedule) => void;
}) {
    const vehicle = vehicleMap.get(schedule.vehicleId);
    const driver1Name = driverMap.get(schedule.driver1Id);
    const driver2Name = schedule.driver2Id ? driverMap.get(schedule.driver2Id) : undefined;
    const { minabusLogoUrl } = useSettings();
    
    const handlePrint = () => {
        const htmlContent = generatePrintableScheduleHTML({
            schedule,
            vehicle,
            driver1Name,
            driver2Name,
            minabusLogoUrl,
        });

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 500);
        } else {
            alert('Por favor, permite ventanas emergentes para poder imprimir la orden de servicio.');
        }
    };

    return (
        <Card className="hover:shadow-lg transition-shadow flex flex-col h-full">
            <CardHeader className="pb-4">
                <div className="flex justify-between items-start gap-2">
                    <div>
                        <CardTitle className="text-lg leading-tight">{schedule.serviceDescription}</CardTitle>
                        <CardDescription>{schedule.client}</CardDescription>
                    </div>
                     <Badge className={statusStyles[schedule.displayStatus]}>{schedule.displayStatus}</Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4 flex-grow">
                 <div className="text-sm rounded-lg border p-3">
                    <div className="flex items-center gap-2 mb-2 font-semibold">
                         <CalendarIcon className="h-4 w-4 text-primary"/>
                        <span>{schedule.date ? format(new Date(schedule.date + 'T00:00:00'), 'EEEE, dd MMMM, yyyy', { locale: es }) : 'N/A'}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        <div className="flex items-center gap-1.5"><Clock className="h-3 w-3"/>Base: <span className="font-mono">{schedule.timeAtBase}</span></div>
                        <div className="flex items-center gap-1.5"><Clock className="h-3 w-3"/>Postura: <span className="font-mono">{schedule.timeAtPosition}</span></div>
                        <div className="flex items-center gap-1.5"><Clock className="h-3 w-3"/>Inicio: <span className="font-mono">{schedule.serviceStartTime}</span></div>
                        <div className="flex items-center gap-1.5"><Clock className="h-3 w-3"/>Llegada: <span className="font-mono">{schedule.estimatedArrivalTime}</span></div>
                    </div>
                </div>

                <div className="space-y-3 text-sm">
                    <DetailItem icon={Route} label="Ruta" value={`${schedule.origin} → ${schedule.destination}`} />
                    {schedule.intermediateStops && (
                        <DetailItem icon={MapPin} label="Paradas Intermedias" value={schedule.intermediateStops} isBlock/>
                    )}
                    <DetailItem icon={Truck} label="Vehículo Asignado" value={vehicle ? `${getVehicleDisplayName(vehicle)} (${vehicle.licensePlate})` : 'N/A'} />
                    <DetailItem icon={User} label="Conductores" value={`${driver1Name || 'N/A'} ${driver2Name ? ` / ${driver2Name}`: '' }`}/>
                </div>
            </CardContent>
            <CardContent className="mt-auto pt-4">
                <div className="flex justify-end">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={handlePrint}>
                                <Printer className="mr-2 h-4 w-4"/> Ver e Imprimir
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onEdit(schedule)}>
                                <Edit className="mr-2 h-4 w-4"/>Editar Servicio
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onStatusUpdate(schedule.id, 'Confirmado')}>
                                <CheckCircle className="mr-2 h-4 w-4"/>Marcar como Confirmado
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onStatusUpdate(schedule.id, 'En Curso')}>
                                <Play className="mr-2 h-4 w-4"/>Iniciar Servicio
                            </DropdownMenuItem>
                             <DropdownMenuItem onClick={() => onStatusUpdate(schedule.id, 'En Ruta')}>
                                <Truck className="mr-2 h-4 w-4"/>Marcar En Ruta
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onStatusUpdate(schedule.id, 'Completado')}>
                                <CheckCircle className="mr-2 h-4 w-4 text-green-500"/>Marcar como Completado
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onCancel(schedule)} className="text-amber-600 focus:text-amber-600">
                                <Ban className="mr-2 h-4 w-4"/>Cancelar Servicio
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(schedule)} className="text-red-600 focus:text-red-600">
                                <Trash2 className="mr-2 h-4 w-4"/>Eliminar Servicio
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardContent>
        </Card>
    );
};
