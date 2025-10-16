
/**
 * @fileOverview Suggests crops to grow based on soil data, current month, and weather.
 *
 * - suggestCropsWithWeather - A function that suggests crops.
 * - SuggestCropsWithWeatherInput - The input type for the suggestCropsWithWeather function.
 * - SuggestCropsWithWeatherOutput - The return type for the suggestCropsWithWeather function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SuggestCropsWithWeatherInputSchema = z.object({
  clay: z.number().describe('Percentage of clay in the soil.'),
  sand: z.number().describe('Percentage of sand in the soil.'),
  silt: z.number().describe('Percentage of silt in the soil.'),
  ph: z.number().describe('The pH level of the soil.'),
  nitrogen: z.number().describe('The nitrogen content of the soil in cg/kg.'),
  month: z.string().describe('The current month of the year (e.g., "July").'),
  temperature: z.number().describe('The current temperature in Celsius.'),
  precipitation: z.number().describe('The current precipitation in mm.'),
});
export type SuggestCropsWithWeatherInput = z.infer<typeof SuggestCropsWithWeatherInputSchema>;

const CropSuggestionSchema = z.object({
    name: z.string().describe('The common name of the suggested crop.'),
    reason: z.string().describe('A brief explanation of why this crop is suitable for the given soil and climate conditions.'),
});

export const SuggestCropsWithWeatherOutputSchema = z.object({
  crops: z.array(CropSuggestionSchema).describe('A list of up to 3 suggested crops.'),
});
export type SuggestCropsWithWeatherOutput = z.infer<typeof SuggestCropsWithWeatherOutputSchema>;


export async function suggestCropsWithWeather(input: SuggestCropsWithWeatherInput): Promise<SuggestCropsWithWeatherOutput> {
  return suggestCropsWithWeatherFlow(input);
}


const suggestCropsWithWeatherPrompt = ai.definePrompt({
  name: 'suggestCropsWithWeatherPrompt',
  input: {schema: SuggestCropsWithWeatherInputSchema},
  output: {schema: SuggestCropsWithWeatherOutputSchema},
  prompt: `You are an agricultural expert providing crop recommendations. Based on the following soil and weather data for the current month, suggest up to 3 crops that would grow well.

  Current Month: {{month}}
  Current Temperature: {{temperature}}°C
  Current Precipitation: {{precipitation}}mm

  Soil Composition:
  - Clay: {{clay}}%
  - Sand: {{sand}}%
  - Silt: {{silt}}%
  - pH: {{ph}}
  - Nitrogen: {{nitrogen}} cg/kg

  For each crop, provide the name and a brief reason why it is a good choice for these conditions.
  Consider the soil texture, pH, nitrogen levels, season, and current weather.
  `,
});


const suggestCropsWithWeatherFlow = ai.defineFlow(
  {
    name: 'suggestCropsWithWeatherFlow',
    inputSchema: SuggestCropsWithWeatherInputSchema,
    outputSchema: SuggestCropsWithWeatherOutputSchema,
  },
  async input => {
    const {output} = await suggestCropsWithWeatherPrompt(input);
    return output!;
  }
);
