/**
 * @fileOverview Suggests crops to grow based on soil data and current month.
 *
 * - suggestCrops - A function that suggests crops.
 * - SuggestCropsInput - The input type for the suggestCrops function.
 * - SuggestCropsOutput - The return type for the suggestCrops function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SuggestCropsInputSchema = z.object({
  clay: z.number().describe('Percentage of clay in the soil.'),
  sand: z.number().describe('Percentage of sand in the soil.'),
  silt: z.number().describe('Percentage of silt in the soil.'),
  ph: z.number().describe('The pH level of the soil.'),
  nitrogen: z.number().describe('The nitrogen content of the soil in cg/kg.'),
  month: z.string().describe('The current month of the year (e.g., "July").'),
});
export type SuggestCropsInput = z.infer<typeof SuggestCropsInputSchema>;

const CropSuggestionSchema = z.object({
    name: z.string().describe('The common name of the suggested crop.'),
    reason: z.string().describe('A brief explanation of why this crop is suitable for the given soil and time of year.'),
});

export const SuggestCropsOutputSchema = z.object({
  crops: z.array(CropSuggestionSchema).describe('A list of up to 3 suggested crops.'),
});
export type SuggestCropsOutput = z.infer<typeof SuggestCropsOutputSchema>;


export async function suggestCrops(input: SuggestCropsInput): Promise<SuggestCropsOutput> {
  return suggestCropsFlow(input);
}


const suggestCropsPrompt = ai.definePrompt({
  name: 'suggestCropsPrompt',
  input: {schema: SuggestCropsInputSchema},
  output: {schema: SuggestCropsOutputSchema},
  prompt: `You are an agricultural expert providing crop recommendations. Based on the following soil data and the current month, suggest up to 3 crops that would grow well.

  Current Month: {{month}}

  Soil Composition:
  - Clay: {{clay}}%
  - Sand: {{sand}}%
  - Silt: {{silt}}%
  - pH: {{ph}}
  - Nitrogen: {{nitrogen}} cg/kg

  For each crop, provide the name and a brief reason why it is a good choice for these conditions.
  Consider the soil texture, pH, nitrogen levels, and the season.
  `,
});


const suggestCropsFlow = ai.defineFlow(
  {
    name: 'suggestCropsFlow',
    inputSchema: SuggestCropsInputSchema,
    outputSchema: SuggestCropsOutputSchema,
  },
  async input => {
    const {output} = await suggestCropsPrompt(input);
    return output!;
  }
);
