'use server';

/**
 * @fileOverview Diagnoses a plant's health from an image.
 *
 * - diagnosePlant - A function that handles the plant diagnosis process.
 * - DiagnosePlantInput - The input type for the diagnosePlant function.
 * - DiagnosePlantOutput - The return type for the diagnosePlant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiagnosePlantInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
    commonName: z.string().describe('The common name of the plant.'),
    scientificName: z.string().describe('The scientific name of the plant.'),
});
export type DiagnosePlantInput = z.infer<typeof DiagnosePlantInputSchema>;

const DiagnosePlantOutputSchema = z.object({
  isHealthy: z.boolean().describe('Whether the plant appears to be healthy or not.'),
  diagnosis: z.string().describe('The diagnosis of the plant\'s health. Provide potential diseases, pests, or other issues.'),
  remedy: z.string().describe('Suggested remedies or treatments for any diagnosed issues.'),
  cause: z.string().describe('The likely cause of the disease or issue (e.g., environmental factors, pests, fungal infection).'),
});
export type DiagnosePlantOutput = z.infer<typeof DiagnosePlantOutputSchema>;

export async function diagnosePlant(
  input: DiagnosePlantInput
): Promise<DiagnosePlantOutput> {
  return diagnosePlantFlow(input);
}

const diagnosePlantPrompt = ai.definePrompt({
  name: 'diagnosePlantPrompt',
  input: {schema: DiagnosePlantInputSchema},
  output: {schema: DiagnosePlantOutputSchema},
  prompt: `You are an expert botanist and plant pathologist, acting as a "Crop Health API".

  Analyze the provided image of a {{commonName}} ({{scientificName}}) and determine its health status. 
  
  Based on the image, please provide the following:
  1.  isHealthy: A boolean indicating if the plant appears healthy.
  2.  diagnosis: If the plant is not healthy, identify potential diseases, pests, or nutrient deficiencies. If it is healthy, state that.
  3.  remedy: If the plant is unhealthy, suggest specific remedies, treatments, or care adjustments. If the plant is healthy, state that no remedy is needed.
  4.  cause: If the plant is unhealthy, explain the likely cause of any diagnosed issue (e.g., overwatering, lack of sunlight, fungal infection). If the plant is healthy, state that there is no cause for concern.

  Image: {{media url=photoDataUri}}

  Respond in a clear, concise, and helpful manner.
  `,
});

const diagnosePlantFlow = ai.defineFlow(
  {
    name: 'diagnosePlantFlow',
    inputSchema: DiagnosePlantInputSchema,
    outputSchema: DiagnosePlantOutputSchema,
  },
  async input => {
    const {output} = await diagnosePlantPrompt(input);
    return output!;
  }
);
