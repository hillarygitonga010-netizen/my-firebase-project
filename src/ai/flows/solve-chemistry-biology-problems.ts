'use server';

/**
 * @fileOverview A flow to solve chemistry and biology problems and provide step-by-step explanations.
 *
 * - solveChemistryBiologyProblem - A function that takes a problem as input and returns a solution with explanation.
 * - SolveChemistryBiologyProblemInput - The input type for the solveChemistryBiologyProblem function.
 * - SolveChemistryBiologyProblemOutput - The return type for the solveChemistryBiologyProblem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SolveChemistryBiologyProblemInputSchema = z.object({
  problem: z.string().describe('The chemistry or biology problem to solve.'),
});
export type SolveChemistryBiologyProblemInput = z.infer<typeof SolveChemistryBiologyProblemInputSchema>;

const SolveChemistryBiologyProblemOutputSchema = z.object({
  solution: z.string().describe('The step-by-step solution to the problem.'),
  explanation: z.string().describe('The explanation of the solution.'),
});
export type SolveChemistryBiologyProblemOutput = z.infer<typeof SolveChemistryBiologyProblemOutputSchema>;

export async function solveChemistryBiologyProblem(input: SolveChemistryBiologyProblemInput): Promise<SolveChemistryBiologyProblemOutput> {
  return solveChemistryBiologyProblemFlow(input);
}

const prompt = ai.definePrompt({
  name: 'solveChemistryBiologyProblemPrompt',
  input: {schema: SolveChemistryBiologyProblemInputSchema},
  output: {schema: SolveChemistryBiologyProblemOutputSchema},
  prompt: `You are an expert university-level tutor for chemistry and biology. Your task is to solve the provided problem with a detailed, step-by-step solution and a clear explanation of the underlying concepts.

Problem:
{{{problem}}}

Break down the solution into logical steps that are easy to follow. For the explanation, clarify the principles, formulas, or biological processes involved. Assume the user is a student trying to learn, not just get the answer.`,
});

const solveChemistryBiologyProblemFlow = ai.defineFlow(
  {
    name: 'solveChemistryBiologyProblemFlow',
    inputSchema: SolveChemistryBiologyProblemInputSchema,
    outputSchema: SolveChemistryBiologyProblemOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
