# INFORME DE TRANSFERENCIA TÉCNICA - INTEGRABUS
**PROYECTO:** IntegraBus - Gestión Integral de Flotas y Seguridad Industrial
**AUTOR Y CREADOR:** Oliver Rojas Areyuna - Ingeniero en Informática
**VERSIÓN:** 2.0.6 (Producción)
**FECHA DE ENTREGA:** Mayo 2025

---

## 1. INTRODUCCIÓN
IntegraBus es una plataforma de software escalable diseñada para el control operativo, comercial y de seguridad de flotas de transporte minero. El sistema centraliza la gestión de activos, operadores, auditoría de combustible y cumplimiento normativo en una arquitectura de nube de alta disponibilidad.

---

## 2. STACK TECNOLÓGICO (TECH STACK)
El sistema ha sido construido bajo un estándar de desarrollo moderno para garantizar rendimiento y seguridad:

*   **Frontend Framework:** Next.js 14.2 (App Router) - Renderizado dinámico forzado para sincronización en tiempo real.
*   **Lenguaje:** TypeScript 5.0 (Strict Mode).
*   **Interfaz de Usuario (UI):** ShadCN UI + Tailwind CSS (Diseño responsivo y adaptativo).
*   **Iconografía:** Lucide-React.
*   **Manejo de Formularios:** React Hook Form + Zod (Validación de esquemas).
*   **Backend & Base de Datos:** Firebase (Google Cloud Platform).
*   **Visualización de Datos:** Recharts (Análisis de tendencias y KPIs).

---

## 3. INFRAESTRUCTURA Y CREDENCIALES
El sistema reside íntegramente en la infraestructura de Google Cloud.

### 3.1. Acceso al Proyecto
*   **Project ID:** `studio-3475394313-e6353`
*   **Firebase Console:** [https://console.firebase.google.com/project/studio-3475394313-e6353/](https://console.firebase.google.com/project/studio-3475394313-e6353/)
*   **GCP Console:** [https://console.cloud.google.com/home/dashboard?project=studio-3475394313-e6353](https://console.cloud.google.com/home/dashboard?project=studio-3475394313-e6353)

### 3.2. Repositorio y Entorno
El desarrollo se realiza en **Firebase Studio** (Google Cloud Workstations). Para la continuidad, el informático debe acceder mediante el entorno de desarrollo en la nube proporcionado por la cuenta administrativa.

---

## 4. ARQUITECTURA DE DATOS (FIRESTORE)
Se utiliza una base de datos NoSQL organizada en las siguientes colecciones raíz:

| Colección | Propósito |
| :--- | :--- |
| `vehicles` | Datos maestros de la flota (Buses/Minibuses). |
| `drivers` | Expedientes digitales del personal. |
| `checklists` | Registros de inspección pre-uso (Público/Privado). |
| `schedules` | Programación logística de servicios. |
| `quotes` | Cotizaciones comerciales y estados de venta. |
| `alcoholTests` | Cargas masivas desde sistema Pheobus. |
| `absences` | Justificaciones de inasistencia para cumplimiento. |
| `settings` | Configuraciones de marca y logos (URLs de Storage). |
| `system_logs` | Registro de errores en producción para diagnóstico. |

### 4.1. Sub-colecciones Críticas
*   `vehicles/{id}/fuelLogs`: Historial de cargas y cálculos de KM/L.
*   `vehicles/{id}/tireMeasurements`: Mediciones de profundidad de surcos.
*   `novedades/{id}/history`: Trazabilidad de estados de incidentes.

---

## 5. FLUJOS DE NEGOCIO CLAVE

### 5.1. Módulo de Combustible (Auditoría)
Ubicación: `src/lib/fuel-actions.ts`. 
Realiza cálculos automáticos de rendimiento comparando el kilometraje actual con el registro anterior inmediato. Los valores se normalizan a 2 decimales para reportes de auditoría.

### 5.2. Módulo de Checklist (Seguridad)
Ubicación: `src/app/checklist/page.tsx`.
Diseñado como módulo público. Posee una **Lista Maestra** integrada en el código para asegurar una carga instantánea (miliseis) sin latencia de red, garantizando que el conductor nunca pierda tiempo en faena.

### 5.3. Sistema de Blindaje de IDs
Ubicación: `src/lib/firestoreId.ts` y `src/lib/firestoreSanitizer.ts`.
Funciones críticas que interceptan cualquier escritura en la base de datos para garantizar que los IDs sean siempre `Strings` y que los objetos complejos (como selectores) se purifiquen antes de guardarse, evitando el error `indexOf` común en SDKs de Firebase.

---

## 6. LIBRERÍAS Y DEPENDENCIAS PRINCIPALES
(Ver `package.json` para versiones exactas)

*   **Firebase SDK:** Para comunicación con Firestore, Auth y Storage.
*   **Date-fns:** Manipulación y formateo de fechas locales (es-CL).
*   **XLSX:** Procesamiento de archivos Excel de Pheobus.
*   **Framer-motion:** Animaciones de la interfaz y chatbot.
*   **JSZip & File-saver:** Para la generación de descargas masivas de expedientes en formato .ZIP.

---

## 7. CONSIDERACIONES DE SEGURIDAD
*   **Acceso administrativo:** Protegido por Firebase Authentication.
*   **Lista Negra:** Implementada en `src/app/(auth)/login/page.tsx` para revocar accesos de forma silenciosa.
*   **Protección de Rutas:** El componente `ProtectedRoute` valida la sesión y el rol del usuario en cada navegación.

---
**DOCUMENTO DE PROPIEDAD INTELECTUAL - OLIVER ROJAS AREYUNA**
