'use server';
/**
 * @fileOverview Generates a humanized lab report from text, a photo, or a PDF of lab notes.
 *
 * - generateLabReport - A function that generates the lab report.
 * - GenerateLabReportInput - The input type for the generateLabReport function.
 * - GenerateLabReportOutput - The return type for the generateLabReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLabReportInputSchema = z.object({
  text: z.string().optional().describe('Raw text containing lab notes or procedure.'),
  photoDataUri: z.string().optional().describe('A photo of lab notes or procedure, as a data URI.'),
  pdfDataUri: z.string().optional().describe('A PDF of lab notes or procedure, as a data URI.'),
});
export type GenerateLabReportInput = z.infer<typeof GenerateLabReportInputSchema>;

const GenerateLabReportOutputSchema = z.object({
  labReport: z.string().describe('The generated, humanized lab report in the required format.'),
});
export type GenerateLabReportOutput = z.infer<typeof GenerateLabReportOutputSchema>;

export async function generateLabReport(
  input: GenerateLabReportInput
): Promise<GenerateLabReportOutput> {
  return generateLabReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLabReportPrompt',
  input: {schema: GenerateLabReportInputSchema},
  output: {schema: GenerateLabReportOutputSchema},
  prompt: `You are an expert academic writer specializing in creating comprehensive and humanized university-level lab reports for chemistry and biology. Your task is to generate a complete lab report based on the provided notes, which could be in text, image, or PDF format.

The generated report MUST be clean, well-arranged, and follow this exact structure, with each section containing a title and a detailed paragraph:
1.  **Title**: A concise and descriptive title for the experiment.
2.  **Introduction**: Provide background information on the experiment, explaining the scientific principles and concepts involved.
3.  **Materials**: List all the materials, chemicals, and equipment used in the experiment.
4.  **Procedure**: Describe the step-by-step methodology followed during the experiment.
5.  **Objectives**: Clearly state the main goals and what the experiment aimed to achieve.
6.  **Observation**: Detail all the qualitative and quantitative observations made during the experiment.
7.  **Result**: Present the final data and outcomes of the experiment, which may include calculations or data tables.
8.  **Discussion**: Analyze and interpret the results. Explain what the results mean, compare them to expected outcomes, and discuss any potential sources of error.
9.  **Conclusion**: Summarize the findings of the experiment in relation to its objectives.
10. **References**: List any sources that were cited or consulted.

Your language must be natural, academic, and avoid any AI-sounding phrases. There is no word limit; ensure each section is well-explained and comprehensive.

Here is the source material for the lab report:
{{#if text}}
**Text Notes:**
{{{text}}}
{{/if}}

{{#if photoDataUri}}
**Image of Notes:**
{{media url=photoDataUri}}
{{/if}}

{{#if pdfDataUri}}
**PDF Document:**
{{media url=pdfDataUri}}
{{/if}}
`,
});

const generateLabReportFlow = ai.defineFlow(
  {
    name: 'generateLabReportFlow',
    inputSchema: GenerateLabReportInputSchema,
    outputSchema: GenerateLabReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
