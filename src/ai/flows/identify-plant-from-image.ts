'use server';

/**
 * @fileOverview Identifies a plant species from an image using the Kindwise Crop API.
 *
 * - identifyPlantFromImage - A function that handles the plant identification process.
 * - IdentifyPlantFromImageInput - The input type for the identifyPlantFromImage function.
 * - IdentifyPlantFromImageOutput - The return type for the identifyPlantFromImage function.
 */

import { z } from 'zod';

// Zod Schemas for API response validation
const IdentificationResultSchema = z.object({
  common_names: z.array(z.string()).min(1),
  scientific_name: z.string(),
  description: z.object({
    value: z.string()
  }).nullable(),
  care_guide: z.object({
    section: z.array(z.object({
      text: z.string()
    }))
  }).nullable()
});

const PostResponseSchema = z.object({
  result: z.object({
    classification: z.object({
      suggestions: z.array(IdentificationResultSchema).min(1),
    }),
  }),
});

const IdentifyPlantFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type IdentifyPlantFromImageInput = z.infer<typeof IdentifyPlantFromImageInputSchema>;


export const IdentifyPlantFromImageOutputSchema = z.object({
  commonName: z.string().describe('The common name of the identified plant species.'),
  scientificName: z.string().describe('The scientific name of the identified plant species.'),
  description: z.string().describe('A description of the plant species.'),
  careInstructions: z.string().describe('Care instructions for the plant species.'),
});
export type IdentifyPlantFromImageOutput = z.infer<typeof IdentifyPlantFromImageOutputSchema>;


const API_KEY = process.env.KINDWISE_API_KEY || 'gMYF9hpBlduVKe2nC5HpFhW3e9RLHxMhxEuvCvqjBJb6TmFDBE';
const API_URL = 'https://crop.kindwise.com/api/v1/identification';

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function identifyPlantFromImage(
  input: IdentifyPlantFromImageInput
): Promise<IdentifyPlantFromImageOutput> {
  const headers = {
    'Api-Key': API_KEY,
    'Content-Type': 'application/json',
  };

  const body = JSON.stringify({
    images: [input.photoDataUri],
    details: "common_names,scientific_name,description,care_guide",
    language: "en"
  });

  const postResponse = await fetch(API_URL, {
    method: 'POST',
    headers,
    body,
  });

  if (!postResponse.ok) {
    const errorText = await postResponse.text();
    throw new Error(`Kindwise API POST error (${postResponse.status}): ${errorText}`);
  }

  const postResult = await postResponse.json();
  const access_token = postResult.access_token;
  
  if (!access_token) {
      throw new Error('Failed to get access token from Kindwise API.');
  }

  // Poll for the result
  let attempts = 0;
  while (attempts < 10) {
      const getResponse = await fetch(`${API_URL}/${access_token}?details=common_names,url,description,taxonomy,rank,gbif_id,inaturalist_id,care_guide`, {
          method: 'GET',
          headers: { 'Api-Key': API_KEY }
      });
      
      if (!getResponse.ok) {
        const errorText = await getResponse.text();
        throw new Error(`Kindwise API GET error (${getResponse.status}): ${errorText}`);
      }

      const getResult = await getResponse.json();

      if (getResult.result?.is_plant?.binary === false) {
        throw new Error("The image does not appear to contain a plant.");
      }

      if (getResult.result?.classification?.suggestions?.length > 0) {
          const parsedResult = PostResponseSchema.safeParse(getResult);

          if (!parsedResult.success) {
            console.error("Zod validation error:", parsedResult.error.flatten());
            throw new Error('Failed to parse the response from Kindwise API.');
          }

          const suggestion = parsedResult.data.result.classification.suggestions[0];
          
          const careInstructions = suggestion.care_guide?.section.map(s => s.text).join('\n\n') || "No detailed care instructions available.";

          return {
            commonName: suggestion.common_names[0],
            scientificName: suggestion.scientific_name,
            description: suggestion.description?.value || 'No description available.',
            careInstructions: careInstructions,
          };
      }
      
      attempts++;
      await delay(2000); // Wait 2 seconds before polling again
  }
  
  throw new Error('Identification timed out or no suggestions found.');
}
