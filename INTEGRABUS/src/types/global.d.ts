// /src/types/global.d.ts

// Define the interface for the speech recognition error event.
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

// Extend the global Window interface to include properties from the Web Speech API.
// This prevents TypeScript errors during build time, as these properties are
// only available in the browser environment.
interface Window {
  SpeechRecognition: typeof SpeechRecognition;
  webkitSpeechRecognition: typeof SpeechRecognition;
}

// Define the interface for the SpeechRecognition event.
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

// Define the interface for a single speech recognition result.
interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

// Define the interface for the list of speech recognition results.
interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

// Define the interface for a speech recognition alternative.
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

// Define the constructor for SpeechRecognition.
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void; // Use the specific error event type
  onend: () => void;
  start(): void;
  stop(): void;
}

// Declare the constructor so it's available globally.
declare var SpeechRecognition: {
  prototype: SpeechRecognition;
  new (): SpeechRecognition;
};

declare var webkitSpeechRecognition: {
  prototype: SpeechRecognition;
  new (): SpeechRecognition;
};
