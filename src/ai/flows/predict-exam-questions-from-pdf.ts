'use server';
/**
 * @fileOverview Predicts potential exam questions from uploaded PDF lecture notes.
 *
 * - predictExamQuestions - A function that handles the prediction of exam questions.
 * - PredictExamQuestionsInput - The input type for the predictExamQuestions function.
 * - PredictExamQuestionsOutput - The return type for the predictExamQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictExamQuestionsInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      'A PDF document of lecture notes, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // prettier-ignore
    ),
});
export type PredictExamQuestionsInput = z.infer<typeof PredictExamQuestionsInputSchema>;

const PredictExamQuestionsOutputSchema = z.object({
  predictedQuestions: z
    .array(z.string())
    .describe('An array of predicted exam questions based on the PDF content.'),
});
export type PredictExamQuestionsOutput = z.infer<typeof PredictExamQuestionsOutputSchema>;

export async function predictExamQuestions(
  input: PredictExamQuestionsInput
): Promise<PredictExamQuestionsOutput> {
  return predictExamQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictExamQuestionsPrompt',
  input: {schema: PredictExamQuestionsInputSchema},
  output: {schema: PredictExamQuestionsOutputSchema},
  prompt: `You are an expert academic analyst specializing in curriculum and examination patterns. Your task is to analyze the provided PDF lecture notes and predict a set of potential exam questions.

Focus on identifying key concepts, important definitions, complex processes, and topics that are emphasized in the notes. The predicted questions should reflect a university-level examination style, covering a range of difficulties from simple recall to application and analysis.

Lecture Notes: {{media url=pdfDataUri}}

Based on the notes, generate a list of likely exam questions.`,
});

const predictExamQuestionsFlow = ai.defineFlow(
  {
    name: 'predictExamQuestionsFlow',
    inputSchema: PredictExamQuestionsInputSchema,
    outputSchema: PredictExamQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
