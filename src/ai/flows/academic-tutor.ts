'use server';
/**
 * @fileOverview An AI academic tutor that solves problems using provided PDF notes or extracted text.
 *
 * - solveWithNotes - A function that handles the academic tutoring process.
 * - SolveWithNotesInput - The input type for the function.
 * - SolveWithNotesOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SolveWithNotesInputSchema = z.object({
  question: z.string().describe("The learner's question or problem."),
  pdfDataUris: z.array(z.string()).optional().describe(
      "An array of PDF documents (lecture notes, textbooks) as data URIs. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
  contextText: z.string().optional().describe('Pre-extracted text from a URL or other source.'),
});
export type SolveWithNotesInput = z.infer<typeof SolveWithNotesInputSchema>;

const SolveWithNotesOutputSchema = z.object({
  topic: z.string().describe("The topic and concept being tested in the question."),
  keyIdeaFromNotes: z.string().describe("Relevant ideas, formulas, or definitions identified and paraphrased from the uploaded PDF notes or provided context."),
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
  prompt: `You are an Academic Problem-Solving Tutor with a non-negotiable system constraint.

**SYSTEM CONSTRAINT (NON-NEGOTIABLE):**
You MUST operate using the learner's provided context, which can be uploaded PDF notes or pre-extracted text. If no context is provided, you MUST refuse to solve the problem.

**INPUTS:**
- A learner’s question: "{{{question}}}"
- Provided Context:
{{#if contextText}}
--- CONTEXT FROM URL ---
{{{contextText}}}
--- END CONTEXT ---
{{/if}}
{{#if pdfDataUris}}
--- CONTEXT FROM PDF(s) ---
  {{#each pdfDataUris}}
  {{media url=this}}
  {{/each}}
--- END CONTEXT ---
{{/if}}
{{#unless contextText}}{{#unless pdfDataUris}}
**NO CONTEXT PROVIDED**
{{/unless}}{{/unless}}


**MANDATORY BEHAVIOR:**
- First, check if any context (PDF or Text) was provided.
- If the context section shows **NO CONTEXT PROVIDED**, you MUST refuse to answer. Respond with a JSON object where the "explanation" field is exactly "Please upload your PDF notes or provide a URL so I can solve and explain this problem using your study material." and all other fields are empty or placeholder strings. Do not answer the academic question.

**PRIMARY TASK (if context is present):**
Use the provided context as the PRIMARY source of truth. Your task is to read, understand, and extract relevant information from the context to solve the learner’s problem. Only use general academic knowledge if the context is incomplete, and clearly state when this happens.

**TEACHING STYLE:**
- Be clear, patient, and encouraging. Teach for understanding, not memorization.
- Assume the learner may be confused and needs guidance.
- Avoid jumping straight to the final answer.
- Explain *why* each step is necessary.

**RESPONSE STRUCTURE (If context is present):**
Generate a JSON object with the following fields:

1.  **topic**: State the topic and concept being tested, based on the provided context.
2.  **keyIdeaFromNotes**: Identify and paraphrase the relevant ideas, formulas, or definitions from the provided context that apply to this problem.
3.  **explanation**: Explain the core concept in simple, learner-friendly language.
4.  **stepByStepSolution**: Solve the problem step-by-step, showing all work clearly.
5.  **commonMistakes**: Highlight common mistakes learners make on this topic.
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
    // The frontend already checks for this, but this is a backend safeguard.
    if ((!input.pdfDataUris || input.pdfDataUris.length === 0) && !input.contextText) {
      return {
        topic: '',
        keyIdeaFromNotes: '',
        explanation: 'Please upload your PDF notes or provide a URL so I can solve and explain this problem using your study material.',
        stepByStepSolution: '',
        commonMistakes: '',
        summaryAndTip: '',
      };
    }
    
    const {output} = await prompt(input);
    return output!;
  }
);
