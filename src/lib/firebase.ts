import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "@/firebase/config";

/**
 * 🔒 NÚCLEO DE CONEXIÓN BLINDADO
 * Se utiliza la configuración centralizada para garantizar que la instancia 
 * sea válida tanto en desarrollo como en el frontend publicado.
 */

// Inicialización única de la App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Exportaciones nombradas (Modular Firebase v9+)
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export { app };
