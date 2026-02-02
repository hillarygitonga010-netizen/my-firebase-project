'use server';

/**
 * @fileOverview Flow for generating ethical images for lab reports and educational content.
 *
 * - generateEthicalImage - Generates an ethical image based on a text prompt.
 * - GenerateEthicalImageInput - The input type for the generateEthicalImage function.
 * - GenerateEthicalImageOutput - The return type for the generateEthicalImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEthicalImageInputSchema = z.object({
  prompt: z
    .string()
    .describe("A text prompt describing the image to generate.  The image must be ethical and appropriate for educational content."),
});
export type GenerateEthicalImageInput = z.infer<typeof GenerateEthicalImageInputSchema>;

const GenerateEthicalImageOutputSchema = z.object({
  imageUrl: z
    .string()
    .describe('The URL of the generated image, as a data URI.'),
});
export type GenerateEthicalImageOutput = z.infer<typeof GenerateEthicalImageOutputSchema>;

export async function generateEthicalImage(input: GenerateEthicalImageInput): Promise<GenerateEthicalImageOutput> {
  return generateEthicalImageFlow(input);
}

const generateEthicalImagePrompt = ai.definePrompt({
  name: 'generateEthicalImagePrompt',
  input: {schema: GenerateEthicalImageInputSchema},
  output: {schema: GenerateEthicalImageOutputSchema},
  prompt: `Generate an image based on the following prompt, ensuring the image is ethical and suitable for educational purposes:

Prompt: {{{prompt}}}

Ensure the generated image adheres to ethical guidelines and is appropriate for academic use. No hate speech, dangerous content, harassment, or sexually explicit content should be present in the generated image.`, 
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const generateEthicalImageFlow = ai.defineFlow(
  {
    name: 'generateEthicalImageFlow',
    inputSchema: GenerateEthicalImageInputSchema,
    outputSchema: GenerateEthicalImageOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: input.prompt
    });
    return { imageUrl: media.url };
  }
);
