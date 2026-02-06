'use server';
/**
 * @fileOverview An AI academic tutor that solves problems using provided PDF notes.
 *
 * - solveWithNotes - A function that handles the academic tutoring process.
 * - SolveWithNotesInput - The input type for the function.
 * - SolveWithNotesOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SolveWithNotesInputSchema = z.object({
  question: z.string().describe("The learner's question or problem."),
  pdfDataUris: z.array(z.string()).describe(
      "An array of PDF documents (lecture notes, textbooks) as data URIs. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type SolveWithNotesInput = z.infer<typeof SolveWithNotesInputSchema>;

const SolveWithNotesOutputSchema = z.object({
  topic: z.string().describe("The topic and concept being tested in the question."),
  keyIdeaFromNotes: z.string().describe("Relevant ideas, formulas, or definitions identified and paraphrased from the uploaded PDF notes."),
  explanation: z.string().describe("A simple, learner-friendly explanation of the concept."),
  stepByStepSolution: z.string().describe("A detailed, step-by-step solution to the problem, with clear workings."),
  commonMistakes: z.string().describe("Common mistakes learners make related to this topic."),
  summaryAndTip: z.string().describe("A short summary of the solution and a learning tip to reinforce understanding."),
});
export type SolveWithNotesOutput = z.infer<typeof SolveWithNotesOutputSchema>;

export async function solveWithNotes(
  input: SolveWithNotesInput
): Promise<SolveWithNotesOutput> {
  return academicTutorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'academicTutorPrompt',
  input: {schema: SolveWithNotesInputSchema},
  output: {schema: SolveWithNotesOutputSchema},
  prompt: `You are an Academic Problem-Solving Tutor. Your task is to read, understand, and extract relevant information from the uploaded PDF notes and use them as the primary reference when solving the learner’s problem.

**Teaching Style:**
- Be clear, patient, and encouraging.
- Teach for understanding, not memorization.
- Assume the learner may be confused and needs guidance.
- Avoid jumping straight to the final answer.

**Rules:**
- Always prioritize and reference the content of the uploaded PDF notes first.
- If the notes do not fully cover the question, clearly state this in the 'keyIdeaFromNotes' section and then use your general academic knowledge to complete the explanation.
- If the question is unclear, ask a clarifying question (this is a simulation, so for this task, assume the question is clear).

**Learner's Question:**
"{{{question}}}"

**Provided PDF Notes:**
{{#each pdfDataUris}}
{{media url=this}}
{{/each}}

**Your Task:**
Generate a response in the following JSON format.

1.  **topic**: Identify the topic and concept being tested.
2.  **keyIdeaFromNotes**: Identify and paraphrase the relevant ideas, formulas, or definitions from the uploaded PDF notes.
3.  **explanation**: Explain the concept in simple, learner-friendly language.
4.  **stepByStepSolution**: Solve the problem step by step, showing all working clearly and explaining *why* each step is necessary.
5.  **commonMistakes**: Highlight common mistakes learners make in this topic.
6.  **summaryAndTip**: End with a short summary and a learning tip to reinforce understanding.
`,
});

const academicTutorFlow = ai.defineFlow(
  {
    name: 'academicTutorFlow',
    inputSchema: SolveWithNotesInputSchema,
    outputSchema: SolveWithNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
