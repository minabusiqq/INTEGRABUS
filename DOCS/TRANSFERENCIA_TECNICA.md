# DOSSIER DE TRANSFERENCIA TÉCNICA - INTEGRABUS
**PROYECTO:** IntegraBus v2.0.6
**AUTOR:** Oliver Rojas Areyuna - Ingeniero en Informática
**FECHA:** Mayo 2025

## 1. RESUMEN EJECUTIVO
IntegraBus es una plataforma de software de grado industrial para el control de flotas y seguridad industrial. El sistema centraliza activos, expedientes digitales y auditoría de combustible.

## 2. ARQUITECTURA
*   **Framework:** Next.js 14.2 (App Router).
*   **Persistencia:** Firestore con capa de blindaje de datos (Data Hardening).
*   **Storage:** Firebase Storage para archivos binarios y expedientes.
*   **Auth:** Firebase Authentication para gestión de accesos corporativos.

## 3. INFRAESTRUCTURA (GOOGLE CLOUD)
*   **Project ID:** `studio-3475394313-e6353`
*   **Consola:** https://console.firebase.google.com/
*   **Configuración SDK:** Localizada en `src/firebase/config.ts`.

## 4. DEPENDENCIAS CRÍTICAS
*   `recharts`: Analítica visual.
*   `xlsx`: Procesamiento de datos externos (Pheobus).
*   `jszip`: Generación de archivos comprimidos.

## 5. CONOCIMIENTOS REQUERIDOS PARA CONTINUIDAD
*   React 18 (Hooks avanzados: useMemo, useCallback).
*   Firebase SDK v10+.
*   TypeScript (Tipado estricto).

**DOCUMENTO DE PROPIEDAD INTELECTUAL CREADO POR OLIVER ROJAS AREYUNA**