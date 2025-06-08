
'use server';

import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
// Import other Genkit plugins as needed, e.g., for Firebase or Dotprompt
// import {firebase} from '@genkit-ai/firebase';
// import {dotprompt} from '@genkit-ai/dotprompt';

// Initialize Genkit with the Google AI plugin.
// Add other plugins to the array if you're using them.
export const ai = genkit({
  plugins: [
    googleAI(),
    // firebase(), // Example: if deploying flows to Firebase Functions
    // dotprompt(),   // Example: if using .prompt files for prompt management
  ],
  // In Genkit v1.x, options like logLevel and enableTracingAndMetrics are typically
  // configured differently (e.g., via environment variables for some plugins,
  // or are default behaviors). Refer to specific plugin documentation if needed.
});

console.log("Genkit (ai object) initialized in @/ai/genkit.ts");
