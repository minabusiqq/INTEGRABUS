'use client';

type LogLevel = "INFO" | "WARN" | "ERROR";

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: any;
  timestamp: string;
}

export function logInfo(message: string, context?: any) {
  log("INFO", message, context);
}

export function logWarn(message: string, context?: any) {
  log("WARN", message, context);
}

export function logError(message: string, context?: any) {
  log("ERROR", message, context);
}

function log(level: LogLevel, message: string, context?: any) {
  if (typeof window === 'undefined') return;

  const entry: LogEntry = {
    level,
    message,
    context,
    timestamp: new Date().toISOString(),
  };

  if (level === "ERROR") {
    console.error("[SYSTEM ERROR]", entry);
  } else if (level === "WARN") {
    console.warn("[SYSTEM WARN]", entry);
  } else {
    console.log("[SYSTEM INFO]", entry);
  }
}
