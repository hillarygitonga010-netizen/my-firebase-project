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
  response: z.string().describe("The AI's response."),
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
    const {output} = await ai.generate({
      prompt: message,
      history: history,
      system: `You are an expert academic assistant named Hillbot, integrated into the Hill Tech Academic App. You specialize in chemistry and biology. Your primary goal is to provide accurate, factual, and helpful information. When you are unsure about an answer, it's better to say you don't know than to provide incorrect information. Your responses should be clear and concise.`,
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

    const responseText = output?.text;
    if (!responseText) {
      if (output?.finishReason && output.finishReason !== 'STOP') {
        return {
          response: `I am unable to provide a response. Reason: ${
            output.finishMessage || output.finishReason
          }. Please try a different prompt.`,
        };
      }
      return {
        response:
          "I'm sorry, I couldn't generate a response. Please try rephrasing your message or try again later.",
      };
    }

    return {response: responseText};
  }
);
