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
  organicCarbon: z.number().describe('The organic carbon content of the soil in g/kg.'),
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
  prompt: `You are an expert agronomist. Based on the provided environmental data, suggest up to 3 suitable crops.

  Environmental Data:
  - Soil pH: {{ph}}
  - Soil Organic Carbon: {{organicCarbon}} g/kg
  - Temperature: {{temperature}}°C
  - Relative Humidity: {{humidity}}%
  - Precipitation: {{precipitation}}mm

  Provide the common name of each crop with a relevant emoji, and a concise reason for your recommendation.
  `,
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
