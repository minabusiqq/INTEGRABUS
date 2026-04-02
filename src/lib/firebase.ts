import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "@/firebase/config";

/**
 * 🔒 NÚCLEO DE CONEXIÓN UNIFICADO V100.0
 * Importa la configuración directamente para evitar errores de variables de entorno en producción.
 */
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export { app };
