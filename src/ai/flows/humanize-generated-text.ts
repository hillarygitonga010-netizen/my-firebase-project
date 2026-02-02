'use server';

/**
 * @fileOverview A flow that humanizes generated text to sound natural and avoid plagiarism.
 *
 * - humanizeText - A function that humanizes the input text.
 * - HumanizeTextOutput - The output type for the humanizeText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HumanizeTextOutputSchema = z.object({
  humanizedText: z.string().describe('The humanized version of the input text.'),
});
export type HumanizeTextOutput = z.infer<typeof HumanizeTextOutputSchema>;

export async function humanizeText(text: string): Promise<HumanizeTextOutput> {
  return humanizeTextFlow({text});
}

const HumanizeTextPrompt = ai.definePrompt({
  name: 'humanizeTextPrompt',
  input: {schema: z.object({text: z.string().describe('The text to humanize.')})},
  output: {schema: HumanizeTextOutputSchema},
  prompt: `You are an expert at humanizing AI-generated text. Rewrite the following text to sound more natural and less like it was written by an AI. Ensure that the meaning is preserved and that the rewritten text is free of plagiarism.

Original Text:
{{{text}}}`,
});

const humanizeTextFlow = ai.defineFlow(
  {
    name: 'humanizeTextFlow',
    inputSchema: z.object({text: z.string()}),
    outputSchema: HumanizeTextOutputSchema,
  },
  async input => {
    const {output} = await HumanizeTextPrompt(input);
    return output!;
  }
);
