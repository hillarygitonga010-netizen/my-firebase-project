import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import next from '@genkit-ai/next';

if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
  throw new Error(
    'The GEMINI_API_KEY environment variable is not set. Please obtain a key from Google AI Studio (https://aistudio.google.com/app/apikey) and add it to your .env file.'
  );
}

export const ai = genkit({
  plugins: [googleAI(), ((next as any).default || next)()],
  model: 'googleai/gemini-2.5-flash',
});
