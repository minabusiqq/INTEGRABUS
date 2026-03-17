'use client';

import { logError } from "./logger";
import { saveLog } from "./logToFirestore";

/**
 * Helper para ejecutar funciones de forma segura, registrando errores en consola y Firestore.
 */
export async function safeExecute<T>(fn: () => Promise<T>, errorContext: string = "Unhandled error"): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    logError(errorContext, error);
    await saveLog("ERROR", errorContext, { 
      message: error.message, 
      stack: error.stack,
      code: error.code 
    });
    throw error;
  }
}
