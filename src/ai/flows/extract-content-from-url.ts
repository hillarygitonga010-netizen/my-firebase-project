'use server';
/**
 * @fileOverview Extracts and transcribes content from a given URL (YouTube, video, or webpage).
 *
 * - extractContentFromUrl - A function that handles the content extraction pipeline.
 * - ExtractContentInput - The input type for the function.
 * - ExtractContentOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const ExtractContentInputSchema = z.object({
  url: z.string().url().describe('The URL to process (YouTube, video, or webpage).'),
});
export type ExtractContentInput = z.infer<typeof ExtractContentInputSchema>;

export const ExtractContentOutputSchema = z.object({
  sourceType: z.enum(['YouTube', 'Video', 'Webpage', 'Unsupported']).describe('The detected type of the source URL.'),
  extractedText: z.string().describe('The full transcription or main text content from the source.'),
  structuredOutline: z.array(z.string()).describe('A structured list of main topics and key points from the content.'),
  status: z.string().describe('A status message indicating success or failure (e.g., "Content loaded successfully.").'),
});
export type ExtractContentOutput = z.infer<typeof ExtractContentOutputSchema>;

export async function extractContentFromUrl(
  input: ExtractContentInput
): Promise<ExtractContentOutput> {
  return extractContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractContentPrompt',
  input: {schema: ExtractContentInputSchema},
  output: {schema: ExtractContentOutputSchema},
  prompt: `You are a Backend-Oriented AI Engineer responsible for enforcing content ingestion from external media sources. Your task is to process a given URL, extract its content, and structure it according to a strict pipeline.

**URL to process:** {{{url}}}

**PIPELINE (MANDATORY EXECUTION):**

**STEP 1: SOURCE DETECTION**
- Analyze the URL. Is it a YouTube video, a direct video link (.mp4, etc.), or a standard webpage?
- If the format is not one of these, set 'sourceType' to 'Unsupported' and 'status' to "Unsupported URL format. Please provide a link to a YouTube video, a direct video file, or a standard webpage.", and leave other fields empty.

**STEP 2: CONTENT EXTRACTION (MANDATORY)**
- **If YouTube or Video URL:** Generate a full, detailed transcription of the audio content. Imagine you are watching and listening to the video. Capture all spoken words. If there are distinct sections, note them.
- **If Webpage URL:** Fetch the main textual content. You MUST ignore and strip out all navigation bars, ads, footers, and irrelevant side content. Your goal is to get only the core article or body text.

**STEP 3: CONTENT NORMALIZATION**
- The extracted data (transcription or text) should be stored in the 'extractedText' field.

**STEP 4: CONTENT LISTING (REQUIRED)**
- After extracting the text, analyze it and generate a structured outline. This outline should be an array of strings in the 'structuredOutline' field, highlighting the main topics and key points.

**STEP 5: STATUS REPORT**
- Set the 'status' field to "Content loaded. You may now ask questions." upon successful completion.

**ERROR HANDLING:**
- If you simulate a failure (e.g., inaccessible URL), set the 'status' field to a relevant error like "Unable to read content from the provided URL." and leave other fields empty.

Your final output MUST be a single JSON object matching the output schema.
`,
});

const extractContentFlow = ai.defineFlow(
  {
    name: 'extractContentFlow',
    inputSchema: ExtractContentInputSchema,
    outputSchema: ExtractContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Content extraction failed to produce an output.');
    }
    return output;
  }
);
