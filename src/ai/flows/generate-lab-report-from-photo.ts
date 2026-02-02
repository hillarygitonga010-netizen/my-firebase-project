'use server';
/**
 * @fileOverview Generates a humanized lab report from a photo of lab notes or procedure.
 *
 * - generateLabReportFromPhoto - A function that generates the lab report.
 * - GenerateLabReportFromPhotoInput - The input type for the generateLabReportFromPhoto function.
 * - GenerateLabReportFromPhotoOutput - The return type for the generateLabReportFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLabReportFromPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of lab notes or procedure, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type GenerateLabReportFromPhotoInput = z.infer<
  typeof GenerateLabReportFromPhotoInputSchema
>;

const GenerateLabReportFromPhotoOutputSchema = z.object({
  labReport: z
    .string()
    .describe('The generated, humanized lab report in the required format.'),
});
export type GenerateLabReportFromPhotoOutput = z.infer<
  typeof GenerateLabReportFromPhotoOutputSchema
>;

export async function generateLabReportFromPhoto(
  input: GenerateLabReportFromPhotoInput
): Promise<GenerateLabReportFromPhotoOutput> {
  return generateLabReportFromPhotoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLabReportFromPhotoPrompt',
  input: {schema: GenerateLabReportFromPhotoInputSchema},
  output: {schema: GenerateLabReportFromPhotoOutputSchema},
  prompt: `You are an expert in generating university lab reports in the format used by Kenyan universities, specifically for chemistry and biology education science degrees.  You will receive a photo of lab notes or a lab procedure.  Your task is to generate a complete, humanized lab report based on the information in the photo. Ensure the report is accurate, well-structured, and avoids any AI-sounding language.  The generated report should be suitable for submission. Photo: {{media url=photoDataUri}}`,
});

const generateLabReportFromPhotoFlow = ai.defineFlow(
  {
    name: 'generateLabReportFromPhotoFlow',
    inputSchema: GenerateLabReportFromPhotoInputSchema,
    outputSchema: GenerateLabReportFromPhotoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
