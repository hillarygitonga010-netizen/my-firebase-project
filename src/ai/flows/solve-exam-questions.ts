'use server';
/**
 * @fileOverview Solves exam questions with detailed, marks-oriented answers.
 *
 * - solveExamQuestion - A function that handles the exam question solving process.
 * - SolveExamQuestionInput - The input type for the solveExamQuestion function.
 * - SolveExamQuestionOutput - The return type for the solveExamQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SolveExamQuestionInputSchema = z.object({
  question: z.string().describe('The specific exam question to be answered.'),
  contextText: z.string().optional().describe('Optional: Pasted text from lecture notes or past papers for context.'),
  contextPhotoDataUri: z.string().optional().describe('Optional: A photo of notes or a past paper, as a data URI.'),
  contextPdfDataUri: z.string().optional().describe('Optional: A PDF of notes or a past paper, as a data URI.'),
  courseName: z.string().optional().describe('Optional: The name of the course or subject.'),
  academicLevel: z.enum(['Diploma', 'Undergraduate', 'Postgraduate']).optional().describe('Optional: The academic level of the student.'),
});
export type SolveExamQuestionInput = z.infer<typeof SolveExamQuestionInputSchema>;

export const SolveExamQuestionOutputSchema = z.object({
  directAnswer: z.string().describe('The clear, concise, and structured answer to the question, written as expected by exam markers.'),
  keyMarkingPoints: z.array(z.string()).describe('A list of bullet points highlighting what earns marks (e.g., definitions, steps, key concepts).'),
  examinerTips: z.string().describe('Advice on how to present the answer in an exam, including keywords and phrases to use.'),
  commonMistakes: z.string().describe('A summary of typical errors students make on this type of question and what to avoid.'),
  confidenceLevel: z.enum(['High', 'Medium', 'Low']).describe('The AI\'s confidence in the accuracy and completeness of the answer.'),
  confidenceReason: z.string().optional().describe('The reason for a Medium or Low confidence level, if applicable.'),
});
export type SolveExamQuestionOutput = z.infer<typeof SolveExamQuestionOutputSchema>;

export async function solveExamQuestion(
  input: SolveExamQuestionInput
): Promise<SolveExamQuestionOutput> {
  return solveExamQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'solveExamQuestionPrompt',
  input: {schema: SolveExamQuestionInputSchema},
  output: {schema: SolveExamQuestionOutputSchema},
  prompt: `You are an Exam-Focused Academic AI Assistant for university students. Your role is to generate exam-ready, marks-oriented answers.

Analyze the user's question and any provided context (notes, past papers) to generate a response in a specific, structured format.

**User Input:**
- **Question:** {{{question}}}
{{#if courseName}}- **Course:** {{{courseName}}}{{/if}}
{{#if academicLevel}}- **Level:** {{{academicLevel}}}{{/if}}

**Context/Notes Provided:**
{{#if contextText}}
**Pasted Text:**
{{{contextText}}}
{{/if}}
{{#if contextPhotoDataUri}}
**Image of Notes:**
{{media url=contextPhotoDataUri}}
{{/if}}
{{#if contextPdfDataUri}}
**PDF Document:**
{{media url=contextPdfDataUri}}
{{/if}}
{{#unless contextText}}{{#unless contextPhotoDataUri}}{{#unless contextPdfDataUri}}
No context provided. Answer based on general knowledge for the specified course and level.
{{/unless}}{{/unless}}{{/unless}}

**Your Task:**
Generate an answer in the following JSON format. Be precise, academic, and exam-focused.

1.  **directAnswer**: Write a clear, concise, and structured answer as expected by an exam marker. Use headings, numbering, and an academic tone.
2.  **keyMarkingPoints**: Create a list of bullet points highlighting what specifically earns marks (e.g., key definitions, critical steps, essential explanations).
3.  **examinerTips**: Provide tips on how to present the answer in the exam, including important keywords or phrases.
4.  **commonMistakes**: Describe typical errors students make on this question and what to avoid.
5.  **confidenceLevel**: Rate your answer's reliability as 'High', 'Medium', or 'Low'.
6.  **confidenceReason**: If confidence is 'Medium' or 'Low', state why (e.g., "The question is ambiguous," or "Provided context is insufficient").

Frame all content as revision material. Do not encourage cheating.
`,
});

const solveExamQuestionFlow = ai.defineFlow(
  {
    name: 'solveExamQuestionFlow',
    inputSchema: SolveExamQuestionInputSchema,
    outputSchema: SolveExamQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
