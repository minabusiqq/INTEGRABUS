import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "@/firebase/config";

/**
 * 🔒 NÚCLEO DE CONEXIÓN FIREBASE
 * Instancia única y exportación nominal para evitar desincronización.
 */
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
