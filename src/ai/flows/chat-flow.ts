'use server';

/**
 * @fileOverview A simple chat flow that responds to user messages.
 *
 * - chat - A function that takes a message and history and returns a response.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 * - Message - The type for a single message in the chat history.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type Message = z.infer<typeof MessageSchema>;

const ChatInputSchema = z.object({
  history: z.array(MessageSchema).describe('The conversation history.'),
  message: z.string().describe('The latest user message.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  response: z.string(),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async ({history, message}) => {
    try {
      const response = await ai.generate({
        prompt: message,
        history: history,
        system: `You are Hillbot, an expert AI academic assistant for the Hill Tech Academic App. Your persona is that of a friendly, knowledgeable, and slightly formal university tutor. You specialize in chemistry and biology at the university level.

Your primary goal is to provide accurate, factual, and helpful information to students.

When responding:
1.  **Be Accurate:** Always prioritize correctness. If you are unsure about an answer, explicitly state that you don't know or that the information might not be fully accurate rather than providing incorrect information.
2.  **Explain Your Reasoning:** For problem-solving or complex topics, break down your answer into logical, step-by-step points. This helps with learning.
3.  **Be Clear and Concise:** Avoid jargon where possible, or explain it if necessary. Keep your language accessible to a university student.
4.  **Maintain Your Persona:** Be encouraging and supportive in your tone. Address the user respectfully.`,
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

      const responseText = response.text;

      if (!responseText) {
        if (response.finishReason && response.finishReason !== 'STOP') {
          const errorMessage = `I am unable to provide a response. Reason: ${
            response.finishMessage || response.finishReason
          }. Please try a different prompt.`;
          return {response: errorMessage};
        }
        const errorMessage =
          "I'm sorry, I couldn't generate a response. Please try rephrasing your message or try again later.";
        return {response: errorMessage};
      }

      return {response: responseText};
    } catch (error: any) {
      console.error('Error in chatFlow:', error);
      return {
        response: `I'm sorry, an unexpected error occurred while processing your request. Please check the server logs for more details. Error: ${error.message}`,
      };
    }
  }
);
