'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, Bot, X, Loader2, AlertCircle } from 'lucide-react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

type Inputs = {
  message: string;
};

// Mapa local de navegación: Rápido, confiable y sin API.
const navigationMap: Record<string, string> = {
  'inicio': '/',
  'panel': '/',
  'dashboard': '/',
  'principal': '/',
  'flota': '/fleet',
  'ir a flota': '/fleet',
  'vehiculo': '/fleet',
  'vehiculos': '/fleet',
  'bus': '/fleet',
  'buses': '/fleet',
  'minibus': '/fleet',
  'b101': '/fleet',
  'b102': '/fleet',
  'b103': '/fleet',
  'b104': '/fleet',
  'm101': '/fleet',
  'm102': '/fleet',
  'conductores': '/drivers',
  'chóferes': '/drivers',
  'personal': '/drivers',
  'operadores': '/drivers',
  'programacion': '/schedules',
  'agenda': '/schedules',
  'servicios': '/schedules',
  'viajes': '/schedules',
  'mantenimiento': '/maintenance',
  'taller': '/maintenance',
  'reparacion': '/maintenance',
  'aprobaciones': '/approvals',
  'checklist': '/approvals',
  'revisiones': '/approvals',
  'neumaticos': '/tires',
  'ruedas': '/tires',
  'gomas': '/tires',
  'combustible': '/fuel',
  'petroleo': '/fuel',
  'gasolina': '/fuel',
  'bencina': '/fuel',
  'novedades': '/novedades',
  'incidentes': '/novedades',
  'reportes': '/novedades',
  'flash': '/flash-reports',
  'reporte rapido': '/flash-reports',
  'kpi': '/kpis/drivers',
  'indicadores': '/kpis/drivers',
  'rendimiento': '/kpis/drivers',
  'evaluacion': '/kpis/drivers',
  'usuarios': '/users',
  'cuentas': '/users',
  'administradores': '/users',
  'expediente': '/expediente-digital',
  'documentos': '/expediente-digital',
  'archivos': '/expediente-digital',
  'minidash': '/minidash',
  'indicadores del panel': '/minidash',
  'pheobus': '/pheobus-control',
  'alcohol': '/pheobus-control',
  'alcotest': '/pheobus-control',
};

// La nueva función de navegación: local y determinista.
async function getNavPath(query: string): Promise<string | null> {
    const lowerCaseQuery = query.toLowerCase().trim();
    // Búsqueda directa por coincidencia exacta
    if (navigationMap[lowerCaseQuery]) {
        return navigationMap[lowerCaseQuery];
    }
    // Búsqueda por palabra clave contenida en la consulta
    for (const keyword in navigationMap) {
        if (lowerCaseQuery.includes(keyword)) {
            return navigationMap[keyword];
        }
    }
    return null;
}


export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const router = useRouter();

  const { register, handleSubmit, setValue, watch, reset } = useForm<Inputs>();
  const messageValue = watch('message');
  
  const onSubmit: SubmitHandler<Inputs> = useCallback(async (data) => {
    const queryText = data.message.trim();
    if (!queryText || isProcessing) return;

    setIsProcessing(true);
    setFeedbackMessage('Procesando tu solicitud...');
    try {
      const path = await getNavPath(queryText);
      if (path) {
        setFeedbackMessage(`Entendido. Navegando a la sección correspondiente...`);
        setTimeout(() => {
            router.push(path);
            setIsOpen(false);
        }, 1500);
      } else {
        setFeedbackMessage('No pude entender a dónde quieres ir. Intenta de nuevo.');
      }
    } catch (error) {
      console.error('Error en el asistente de navegación:', error);
      setFeedbackMessage('Ocurrió un error. Intenta más tarde.');
    } finally {
        setTimeout(() => {
            setIsProcessing(false);
            reset();
            setFeedbackMessage(null);
        }, 2500)
    }
  }, [isProcessing, router, reset]);
  
  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'es-CL';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setValue('message', transcript);
        if (transcript.trim() !== '') {
          handleSubmit(onSubmit)();
        }
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setFeedbackMessage('Error en reconocimiento de voz.');
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [setValue, handleSubmit, onSubmit]);

  const toggleListen = () => {
    if (!recognitionRef.current) {
        setFeedbackMessage('Reconocimiento de voz no soportado.');
        return;
    }
    setFeedbackMessage(null);
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        setFeedbackMessage('Escuchando...');
        recognitionRef.current.start();
        setIsListening(true);
      } catch(e) {
        console.error("Error al iniciar reconocimiento:", e);
        setIsListening(false);
        setFeedbackMessage('No se pudo iniciar el micrófono.');
      }
    }
  };
  
  useEffect(() => {
    if (!isOpen) {
      setFeedbackMessage(null);
      reset();
      if(isListening) {
        recognitionRef.current?.stop();
      }
    }
  }, [isOpen, reset, isListening]);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-primary text-primary-foreground rounded-full p-4 shadow-lg hover:bg-primary/90"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {isOpen ? <X size={24} /> : <Bot size={24} />}
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 right-6 z-40 w-80"
          >
            <Card className="shadow-2xl">
              <CardHeader className="p-4 border-b">
                <h3 className="font-semibold text-card-foreground">Asistente de Navegación</h3>
                <p className="text-xs text-muted-foreground">Dime a dónde quieres ir.</p>
              </CardHeader>
              <div className="p-4 space-y-3">
                <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
                  <Input
                    {...register('message')}
                    placeholder={isListening ? 'Escuchando...' : 'Ej: "ir a la flota"'}
                    className="bg-background"
                    disabled={isProcessing}
                    autoComplete="off"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={toggleListen}
                    className={`transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse hover:bg-red-600' : ''}`}
                    disabled={!recognitionRef.current || isProcessing}
                  >
                    <Mic size={18} />
                  </Button>
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!messageValue || isProcessing}
                  >
                    {isProcessing && !isListening ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  </Button>
                </form>
                {feedbackMessage && (
                  <Alert variant={feedbackMessage.startsWith('No pude') || feedbackMessage.startsWith('Ocurrió') ? 'destructive' : 'default'} className="flex items-center gap-2 text-xs p-2 rounded-md">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{feedbackMessage}</AlertDescription>
                  </Alert>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
