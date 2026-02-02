'use server';

/**
 * @fileOverview A flow that paraphrases and humanizes generated text to sound natural and avoid plagiarism.
 *
 * - humanizeText - A function that paraphrases and humanizes the input text.
 * - HumanizeTextOutput - The output type for the humanizeText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HumanizeTextOutputSchema = z.object({
  humanizedText: z.string().describe('The paraphrased and humanized version of the input text.'),
});
export type HumanizeTextOutput = z.infer<typeof HumanizeTextOutputSchema>;

export async function humanizeText(text: string): Promise<HumanizeTextOutput> {
  return humanizeTextFlow({text});
}

const HumanizeTextPrompt = ai.definePrompt({
  name: 'humanizeTextPrompt',
  input: {schema: z.object({text: z.string().describe('The text to paraphrase and humanize.')})},
  output: {schema: HumanizeTextOutputSchema},
  prompt: `You are an expert at paraphrasing and humanizing AI-generated text. Rewrite the following text to sound more natural, less like it was written by an AI, and to avoid plagiarism. Ensure that the original meaning is preserved.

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
