import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "@/firebase/config";

/**
 * 🔒 NÚCLEO DE CONEXIÓN FIREBASE V9+
 * Garantiza una instancia única y estable para todo el proyecto.
 */

// Inicialización segura: evita el error de "Firebase App already exists"
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Instancia de Base de Datos (Firestore)
export const db = getFirestore(app);

// Instancia de Autenticación
export const auth = getAuth(app);

// Instancia de Almacenamiento (Storage)
export const storage = getStorage(app);

export default app;
