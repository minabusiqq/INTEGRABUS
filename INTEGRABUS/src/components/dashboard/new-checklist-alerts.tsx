'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Checklist } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BellRing, CheckCircle, Clock, VolumeX, Bell, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { notificationSound } from '@/lib/sounds';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '../ui/button';

const ORIGINAL_DOC_TITLE = 'Panel de Control | Integrabus';

export function NewChecklistAlerts() {
    const firestore = useFirestore();
    const router = useRouter();
    const [pendingChecklists, setPendingChecklists] = useState<Checklist[]>([]);
    const [notificationPermission, setNotificationPermission] = useState('default');
    const [showAlarmOverlay, setShowAlarmOverlay] = useState(false);
    
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const soundIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const titleIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const previousCountRef = useRef<number>(0);

    const checklistsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'checklists'), where('status', '==', 'pending')) : null,
        [firestore]
    );

    const { data, isLoading } = useCollection<Checklist>(checklistsQuery);

    useEffect(() => {
        if ('Notification' in window) {
            setNotificationPermission(Notification.permission);
        }
        audioRef.current = new Audio(notificationSound);
    }, []);

    const requestNotificationPermission = () => {
        if ('Notification' in window) {
            Notification.requestPermission().then(permission => {
                setNotificationPermission(permission);
            });
        }
    };
    
    const showNotification = (count: number, checklist?: Checklist) => {
        if (notificationPermission === 'granted' && checklist) {
            const body = `Nuevo checklist de ${checklist.driverName} para el vehículo ${checklist.vehicleBusNumber}.`;
            const notification = new Notification(`🚨 (${count}) Checklist Pendiente de Aprobación`, {
                body: body,
                icon: '/favicon.ico',
                tag: 'new-checklist',
                requireInteraction: true,
            });
            notification.onclick = () => {
                window.focus();
                router.push('/approvals');
            };
        }
    };

    const stopAlarms = () => {
        if (soundIntervalRef.current) {
            clearInterval(soundIntervalRef.current);
            soundIntervalRef.current = null;
        }
        if (titleIntervalRef.current) {
            clearInterval(titleIntervalRef.current);
            titleIntervalRef.current = null;
        }
        document.title = ORIGINAL_DOC_TITLE;
        setShowAlarmOverlay(false);
    };

    const startAlarms = (count: number) => {
        // Start title flashing
        if (document.hidden && !titleIntervalRef.current) {
            titleIntervalRef.current = setInterval(() => {
                document.title = document.title.startsWith('🚨') 
                    ? ORIGINAL_DOC_TITLE 
                    : `🚨 (${count}) ¡NUEVO CHECKLIST!`;
            }, 1000);
        }

        // Start sound interval
        if (!soundIntervalRef.current) {
            soundIntervalRef.current = setInterval(() => {
                audioRef.current?.play().catch(e => console.log("Audio play failed:", e));
            }, 3000);
        }

        // Show visual alarm overlay
        setShowAlarmOverlay(true);
    };

    const handleCardClick = () => {
        stopAlarms();
        router.push('/approvals');
    }

    const latestChecklist = useMemo(() => {
        const safeData = data || [];
        if (safeData.length === 0) return null;
        return [...safeData].sort((a,b) => b.createdAt.toMillis() - a.createdAt.toMillis())[0];
    }, [data]);

    useEffect(() => {
      const safeData = data || [];
      setPendingChecklists(safeData);
      const currentCount = safeData.length;

      if (!isLoading) {
          if (currentCount > 0 && currentCount > previousCountRef.current) {
              showNotification(currentCount, latestChecklist || undefined);
              startAlarms(currentCount);
          } else if (currentCount > 0) {
              // Keep alarms running if there are still pending items
              startAlarms(currentCount);
          } else {
              stopAlarms();
          }
      }
      previousCountRef.current = currentCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, isLoading, notificationPermission, latestChecklist]);
    
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                stopAlarms(); // Stop flashing title when tab is visible
            } else if (pendingChecklists.length > 0) {
                 startAlarms(pendingChecklists.length);
            }
        };
        
        window.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('focus', () => stopAlarms());

        return () => {
            window.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('focus', () => stopAlarms());
            stopAlarms();
        };
    }, [pendingChecklists.length]);

    if (showAlarmOverlay) {
        return (
            <div 
                className="fixed inset-0 z-[9999] bg-red-600/90 backdrop-blur-sm flex flex-col justify-center items-center text-white text-center p-4 animate-pulse"
                onClick={() => setShowAlarmOverlay(false)}
            >
                <BellRing className="h-32 w-32 mb-8" />
                <h1 className="text-5xl font-bold mb-4">¡NUEVO CHECKLIST PENDIENTE!</h1>
                <p className="text-2xl">Hay {pendingChecklists.length} checklist(s) esperando aprobación.</p>
                <Button onClick={handleCardClick} variant="secondary" size="lg" className="mt-12 text-lg">
                    Ver Checklist(s)
                </Button>
            </div>
        );
    }

    if (isLoading) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        <Skeleton className="h-5 w-48" />
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        );
    }

    if (pendingChecklists.length === 0) {
        return (
             <Card className="border-green-500/50 bg-green-500/5 w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    Checklists al Día
                    </CardTitle>
                    <CardDescription>
                    No hay checklists pendientes de aprobación.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }
    
    const isPermissionDenied = notificationPermission === 'denied';
    const isPermissionDefault = notificationPermission === 'default';

    return (
        <Card 
            onClick={!isPermissionDenied ? handleCardClick : undefined} 
            className={`w-full max-w-md transition-colors ${pendingChecklists.length > 0 ? 'border-yellow-500/80 bg-yellow-500/10' : ''} ${isPermissionDenied ? 'border-red-500/50 bg-red-500/5' : 'cursor-pointer hover:bg-yellow-500/20'}`}
        >
            <CardHeader>
                <CardTitle className={`flex items-center gap-2 text-2xl ${isPermissionDenied ? 'text-red-600' : 'text-yellow-600'}`}>
                    <AlertTriangle className="h-8 w-8" />
                    {isPermissionDenied 
                        ? 'Notificaciones Bloqueadas' 
                        : `${pendingChecklists.length} Checklist(s) Pendiente(s)`
                    }
                </CardTitle>
                <CardDescription>
                    {isPermissionDenied
                      ? 'Habilita las notificaciones en tu navegador para recibir alertas de sonido.'
                      : 'Nuevos checklists esperando tu aprobación.'
                    }
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
                {isPermissionDefault && (
                    <Button
                        onClick={(e) => {
                            e.stopPropagation();
                            requestNotificationPermission();
                        }}
                        className="w-full"
                    >
                       <Bell className="mr-2 h-4 w-4" /> Habilitar Notificaciones de Sonido
                    </Button>
                )}
                 {!isPermissionDenied && latestChecklist && (
                     <>
                        <p className="font-semibold">Último recibido:</p>
                        <div className='flex items-center gap-2 text-muted-foreground'>
                             <Clock className="h-4 w-4" />
                             <span>{latestChecklist.driverName} - {latestChecklist.vehicleBusNumber}</span>
                        </div>
                         <p className="text-xs text-muted-foreground">
                            {latestChecklist.createdAt?.toDate ? format(latestChecklist.createdAt.toDate(), "dd 'de' MMMM, yyyy 'a las' HH:mm", { locale: es }) : 'N/A'}
                        </p>
                    </>
                 )}
            </CardContent>
        </Card>
    )
}
