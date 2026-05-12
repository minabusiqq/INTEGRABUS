# INFORME DE TRANSFERENCIA TÉCNICA - INTEGRABUS
**PROYECTO:** IntegraBus - Gestión Integral de Flotas y Seguridad Industrial
**AUTOR Y CREADOR:** Oliver Rojas Areyuna - Ingeniero en Informática
**VERSIÓN:** 2.0.6 (Producción - Entrega Final)
**FECHA:** Mayo 2025

---

## 1. RESUMEN EJECUTIVO
IntegraBus es una plataforma de software de grado industrial diseñada para el control crítico de flotas de transporte y cumplimiento de seguridad. El sistema centraliza la gestión de activos, expedientes digitales, auditoría de combustible y monitoreo de seguridad en una arquitectura de nube híbrida.

---

## 2. ARQUITECTURA Y CONSTRUCCIÓN (SYSTEM DESIGN)
El sistema fue construido siguiendo principios de **Clean Architecture** y **Atomic Design**, priorizando la disponibilidad y la integridad de los datos.

### 2.1. Metodología de Construcción
*   **Frontend Reactive Core:** Construido sobre **Next.js 14.2** utilizando el **App Router**. Se implementó un paradigma de renderizado dinámico (`force-dynamic`) para garantizar que la información de flota y seguridad sea siempre la versión más reciente en tiempo real (Real-time Sync).
*   **Blindaje de Datos (Data Hardening):** Se desarrolló una capa intermedia de comunicación (`src/lib/firestoreSafe.ts`) que intercepta todas las peticiones a la base de datos. Esta capa purifica los objetos y garantiza que los IDs sean siempre cadenas de texto puras, eliminando los errores comunes de colisión de tipos en entornos NoSQL.
*   **Módulo Público vs. Privado:** El sistema cuenta con una arquitectura desacoplada. El módulo de **Checklist** es público y de carga instantánea (Zero-Latency), mientras que los módulos de gestión están protegidos por **Firebase Auth** y reglas de seguridad de nivel granular.

---

## 3. STACK TECNOLÓGICO Y DEPENDENCIAS
El informático a cargo debe dominar las siguientes tecnologías integradas en el proyecto:

### 3.1. Core Tecnológico
*   **Framework:** Next.js 14+ (React 18).
*   **Lenguaje:** TypeScript (Tipado estricto para modelos de datos).
*   **Backend as a Service (BaaS):** Firebase (Firestore, Auth, Storage, App Hosting).
*   **Estilos:** Tailwind CSS + ShadCN UI (Componentes Radix UI).

### 3.2. Librerías Críticas (package.json)
*   `firebase`: Comunicación con el motor de Google.
*   `recharts`: Motor de analítica visual para KPIs y combustible.
*   `xlsx`: Procesamiento de datos masivos (Pheobus/Excel).
*   `jszip` & `file-saver`: Generación de archivos comprimidos para descargas masivas de expedientes.
*   `framer-motion`: Lógica de animaciones y feedback de interfaz.
*   `zod` & `react-hook-form`: Validación de esquemas y gestión de formularios complejos.

---

## 4. INFRAESTRUCTURA Y CREDENCIALES EN LA NUBE
El sistema reside íntegramente en **Google Cloud Platform**.

*   **Project ID:** `studio-3475394313-e6353`
*   **Consola Administrativa:** [https://console.firebase.google.com/](https://console.firebase.google.com/)
*   **Entorno de Desarrollo:** Firebase Studio (Nube de Google Cloud).
*   **Configuración del SDK:** Localizada en `src/firebase/config.ts`. NO modificar sin autorización de red.

---

## 5. ESQUEMA DE DATOS Y FLUJOS DE NEGOCIO
### 5.1. Estructura Firestore (NoSQL)
| Colección | Lógica de Negocio |
| :--- | :--- |
| `vehicles` | Almacena el gemelo digital de la flota. Incluye sub-colecciones de `fuelLogs` y `tireMeasurements`. |
| `drivers` | Repositorio maestro de personal. Cada documento es un expediente con vínculos a Firebase Storage. |
| `checklists` | Registro histórico de seguridad. Los estados fluyen de `pending` -> `approved` / `rejected`. |
| `quotes` | Motor comercial. Gestiona folios correlativos y cálculos de tarifas automatizados. |
| `alcoholTests` | Cargas masivas desde Pheobus con validación de RUT para cumplimiento normativo. |
| `settings` | Configuración global de marca (Logos corporativos). |

### 5.2. Flujos Críticos
*   **Sincronización de Combustible:** Realiza un cálculo diferencial entre el kilometraje actual y el último registro de la sub-colección del vehículo para determinar KM/L.
*   **Seguridad de Acceso:** Implementa una **Lista Negra** activa en el middleware y componentes de ruta para revocar accesos de forma silenciosa e inmediata.

---

## 6. REQUISITOS DEL DESARROLLADOR (CONTINUIDAD)
Para mantener o escalar IntegraBus, el profesional debe poseer conocimientos avanzados en:

1.  **React Hooks Avanzados:** Uso de `useMemo`, `useCallback` y Hooks personalizados para suscripciones en tiempo real.
2.  **NoSQL Modeling:** Capacidad para diseñar estructuras de datos escalables y denormalizadas.
3.  **Firebase SDK v10+:** Gestión de reglas de seguridad, almacenamiento de archivos y autenticación.
4.  **Next.js App Router:** Entender la diferencia entre Client Components y Server Components.
5.  **TypeScript Avanzado:** Gestión de interfaces complejas y tipos genéricos.

---
**DOCUMENTO DE PROPIEDAD INTELECTUAL Y TRANSFERENCIA TÉCNICA**
**CREADO POR OLIVER ROJAS AREYUNA - INGENIERO EN INFORMÁTICA**
