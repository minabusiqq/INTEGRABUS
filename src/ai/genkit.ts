'use server';

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// This is the primary configuration for the AI capabilities of the app.
// It sets up the Google AI provider. The API key is automatically read
// from the process.env.GEMINI_API_KEY environment variable.
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  // Omit raw data from logs
});
