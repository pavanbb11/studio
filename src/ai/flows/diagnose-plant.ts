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
  disease: z.string().describe('The name of the disease or issue, if any. If healthy, state "No disease detected."'),
  explanation: z.string().describe('A detailed explanation of the disease, its symptoms, and impact on the plant.'),
  solution: z.string().describe('A detailed, step-by-step solution or treatment plan for the diagnosed disease.'),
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
  prompt: `You are an expert plant pathologist. Analyze the provided image of a {{commonName}} ({{scientificName}}) and determine its health status.

  Based on the image, provide the following:
  1. isHealthy: A boolean indicating if the plant is healthy.
  2. disease: If the plant is unhealthy, provide the specific name of the disease, pest, or deficiency. If it is healthy, state "No disease detected."
  3. explanation: If a disease is found, provide a detailed explanation of what it is, its common symptoms, and how it affects the plant. If healthy, state that the plant shows no signs of distress.
  4. solution: If a disease is found, provide a clear, step-by-step solution and treatment plan. If healthy, state that no treatment is necessary.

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
