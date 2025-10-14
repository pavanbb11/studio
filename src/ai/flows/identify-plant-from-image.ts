'use server';
/**
 * @fileOverview Identifies a plant from an image.
 *
 * - identifyPlantFromImage - A function that handles the plant identification process.
 * - IdentifyPlantInput - The input type for the identifyPlantFromImage function.
 * - IdentifyPlantOutput - The return type for the identifyPlantFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyPlantInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyPlantInput = z.infer<typeof IdentifyPlantInputSchema>;

const IdentifyPlantOutputSchema = z.object({
  commonName: z.string().describe('The most common name of the identified plant.'),
  scientificName: z.string().describe('The scientific name of the identified plant.'),
  isPlant: z.boolean().describe('Whether the image contains a plant or not.'),
});
export type IdentifyPlantOutput = z.infer<typeof IdentifyPlantOutputSchema>;

export async function identifyPlantFromImage(
  input: IdentifyPlantInput
): Promise<IdentifyPlantOutput> {
  return identifyPlantFlow(input);
}

const identifyPlantPrompt = ai.definePrompt({
  name: 'identifyPlantPrompt',
  input: {schema: IdentifyPlantInputSchema},
  output: {schema: IdentifyPlantOutputSchema},
  prompt: `You are a plant identification expert. Analyze the provided image and identify the plant.

  If the image contains a plant, provide its common and scientific names.
  If the image does not contain a plant, set isPlant to false and leave the names empty.

  Image: {{media url=photoDataUri}}`,
});

const identifyPlantFlow = ai.defineFlow(
  {
    name: 'identifyPlantFlow',
    inputSchema: IdentifyPlantInputSchema,
    outputSchema: IdentifyPlantOutputSchema,
  },
  async input => {
    const {output} = await identifyPlantPrompt(input);
    return output!;
  }
);
