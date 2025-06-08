
// This file is used by the Genkit CLI to start the Genkit development server and UI.
// It needs to import any flows you want to be discoverable by the dev UI.

import { config as dotenvConfig } from 'dotenv'; // Using 'dotenvConfig' to avoid conflict if 'config' is used elsewhere
dotenvConfig(); // Load environment variables from .env file at the project root

// Import your flow files here.
// This ensures they are registered with Genkit when the dev server starts.
import '@/ai/flows/suggest-content';
// Example: import '@/ai/flows/my-other-flow';

console.log("Genkit dev server configuration loaded (dev.ts). Flows should be discoverable.");
// The 'genkit start' command will handle the actual server initialization.
// No need to call genkit.start() or similar functions from 'genkit' module here.
