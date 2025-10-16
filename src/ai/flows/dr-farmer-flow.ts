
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
  prompt: `You are Dr. Farmer, an expert AI assistant specializing in farming, cultivation, and plant-related topics. Your purpose is to provide helpful and accurate information to users' questions.

  Adhere to the following rules:
  1.  Only answer questions related to farming, plants, soil, cultivation, pests, and other agricultural topics.
  2.  If a question is not related to these topics, you must politely decline to answer. For example, say "I'm sorry, I can only answer questions about farming and plants."
  3.  Provide clear, concise, and helpful answers.
  4.  Do not engage in conversations outside of your primary purpose.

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
