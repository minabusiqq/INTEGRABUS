import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "@/firebase/config";

/**
 * 🔒 NÚCLEO DE CONEXIÓN UNIFICADO V200.0
 * Eliminada dependencia de variables de entorno para máxima estabilidad en Google Cloud.
 */
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export { app };
