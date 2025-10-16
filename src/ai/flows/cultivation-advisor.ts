
/**
 * @fileOverview Provides crop suggestions based on soil and weather data.
 *
 * - cultivationAdvisor - A function that returns crop recommendations.
 * - CultivationAdvisorInput - The input type for the cultivationAdvisor function.
 * - CultivationAdvisorOutput - The return type for the cultivationAdvisor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const CultivationAdvisorInputSchema = z.object({
  ph: z.number().describe('The pH level of the soil.'),
  temperature: z.number().describe('The current temperature in Celsius.'),
  precipitation: z.number().describe('The current precipitation in mm.'),
  humidity: z.number().describe('The current relative humidity as a percentage.'),
});
export type CultivationAdvisorInput = z.infer<typeof CultivationAdvisorInputSchema>;

const CropSuggestionSchema = z.object({
    name: z.string().describe('The common name of the suggested crop, including an emoji.'),
    reason: z.string().describe('A brief explanation of why this crop is suitable for the given soil and climate conditions.'),
});

export const CultivationAdvisorOutputSchema = z.object({
  crops: z.array(CropSuggestionSchema).describe('A list of up to 3 suggested crops.'),
});
export type CultivationAdvisorOutput = z.infer<typeof CultivationAdvisorOutputSchema>;

export async function cultivationAdvisor(input: CultivationAdvisorInput): Promise<CultivationAdvisorOutput> {
  return cultivationAdvisorFlow(input);
}

const cultivationAdvisorPrompt = ai.definePrompt({
  name: 'cultivationAdvisorPrompt',
  input: {schema: CultivationAdvisorInputSchema},
  output: {schema: CultivationAdvisorOutputSchema},
  prompt: `You are an agriculture advisor. Given the soil pH = {{ph}}, temperature = {{temperature}}°C, humidity = {{humidity}}%, rainfall = {{precipitation}} mm, suggest 3 best crops to grow now. Explain your reasoning briefly.`,
});

const cultivationAdvisorFlow = ai.defineFlow(
  {
    name: 'cultivationAdvisorFlow',
    inputSchema: CultivationAdvisorInputSchema,
    outputSchema: CultivationAdvisorOutputSchema,
  },
  async input => {
    const {output} = await cultivationAdvisorPrompt(input);
    return output!;
  }
);
