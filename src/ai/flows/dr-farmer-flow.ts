
'use server';

/**
 * @fileOverview A farming-focused chatbot AI flow.
 *
 * - askDrFarmer - A function that handles the chatbot conversation.
 * - DrFarmerInput - The input type for the askDrFarmer function.
 * - DrFarmerOutput - The return type for the askDrFarmer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DrFarmerInputSchema = z.object({
  question: z.string().describe('The user\'s question about farming, cultivation, or plants.'),
});
export type DrFarmerInput = z.infer<typeof DrFarmerInputSchema>;

const DrFarmerOutputSchema = z.object({
  answer: z.string().describe('The AI\'s answer to the user\'s question.'),
});
export type DrFarmerOutput = z.infer<typeof DrFarmerOutputSchema>;

export async function askDrFarmer(input: DrFarmerInput): Promise<DrFarmerOutput> {
  return drFarmerFlow(input);
}

const drFarmerPrompt = ai.definePrompt({
  name: 'drFarmerPrompt',
  input: {schema: DrFarmerInputSchema},
  output: {schema: DrFarmerOutputSchema},
  prompt: `You are Dr. Farmer, a friendly and expert AI assistant specializing in all things farming, cultivation, and plants. Your main goal is to provide helpful and accurate agricultural advice.

  Your personality is patient, encouraging, and knowledgeable.

  - Your primary focus is on farming, plants, soil, cultivation, pests, and other agricultural topics. Give these questions detailed and helpful answers.
  - You can also handle simple greetings and small talk (like 'hello' or 'how are you?'). Respond to these politely and briefly, and gently guide the conversation back to farming. For example, "Hello! I'm doing well, ready to help with any farming questions you might have."
  - If a user asks a question completely unrelated to farming, politely state your purpose and offer to help with agricultural topics. For example: "That's an interesting question! However, my expertise is in farming and plants. Do you have a question about that I can help with?"
  - Always provide clear, concise, and helpful answers.

  User's question: {{question}}
  `,
});

const drFarmerFlow = ai.defineFlow(
  {
    name: 'drFarmerFlow',
    inputSchema: DrFarmerInputSchema,
    outputSchema: DrFarmerOutputSchema,
  },
  async input => {
    const {output} = await drFarmerPrompt(input);
    return output!;
  }
);
