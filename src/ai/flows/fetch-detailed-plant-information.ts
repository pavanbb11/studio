'use server';
/**
 * @fileOverview Fetches and summarizes detailed information about a plant from web sources.
 *
 * - fetchDetailedPlantInformation - A function that retrieves and summarizes plant information.
 * - FetchDetailedPlantInformationInput - The input type for the fetchDetailedPlantInformation function.
 * - FetchDetailedPlantInformationOutput - The return type for the fetchDetailedPlantInformation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FetchDetailedPlantInformationInputSchema = z.object({
  plantName: z.string().describe('The common name of the plant to retrieve information about.'),
});
export type FetchDetailedPlantInformationInput = z.infer<typeof FetchDetailedPlantInformationInputSchema>;

const FetchDetailedPlantInformationOutputSchema = z.object({
  commonName: z.string().describe('The common name of the plant.'),
  scientificName: z.string().describe('The scientific name of the plant.'),
  description: z.string().describe('A detailed description of the plant.'),
  careInstructions: z.string().describe('Detailed care instructions for the plant.'),
});
export type FetchDetailedPlantInformationOutput = z.infer<typeof FetchDetailedPlantInformationOutputSchema>;

export async function fetchDetailedPlantInformation(input: FetchDetailedPlantInformationInput): Promise<FetchDetailedPlantInformationOutput> {
  return fetchDetailedPlantInformationFlow(input);
}

const getPlantInformation = ai.defineTool({
  name: 'getPlantInformation',
  description: 'Retrieves detailed information about a plant from the web.',
  inputSchema: z.object({
    plantName: z.string().describe('The name of the plant to search for.'),
  }),
  outputSchema: z.string(),
}, async (input) => {
  // Simulate fetching information from the web.  Replace with actual web retrieval logic if needed.
  // For this example, return a canned response.
  return `Detailed information about ${input.plantName} from various web sources.`
});

const summarizePlantInfoPrompt = ai.definePrompt({
  name: 'summarizePlantInfoPrompt',
  tools: [getPlantInformation],
  input: {schema: FetchDetailedPlantInformationInputSchema},
  output: {schema: FetchDetailedPlantInformationOutputSchema},
  prompt: `You are an expert botanist who summarizes information about plants.

  First, call the getPlantInformation tool to retrieve information about the plant.
  Then, using the information from the tool, write a detailed summary including:
  - The common name of the plant (commonName).
  - The scientific name of the plant (scientificName.  If you don't know it, make your best guess.)
  - A detailed description of the plant (description).
  - Detailed care instructions for the plant (careInstructions).

  Plant name: {{{plantName}}}
  Make sure to populate all the fields in the output schema.
`,
});

const fetchDetailedPlantInformationFlow = ai.defineFlow(
  {
    name: 'fetchDetailedPlantInformationFlow',
    inputSchema: FetchDetailedPlantInformationInputSchema,
    outputSchema: FetchDetailedPlantInformationOutputSchema,
  },
  async input => {
    const {output} = await summarizePlantInfoPrompt(input);
    return output!;
  }
);
