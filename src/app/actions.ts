
'use server';

import { identifyPlantFromImage, type IdentifyPlantFromImageOutput } from '@/ai/flows/identify-plant-from-image';
import { diagnosePlant, type DiagnosePlantInput, type DiagnosePlantOutput } from '@/ai/flows/diagnose-plant';

export async function identifyPlantAction(
  photoDataUri: string
): Promise<{ success: true; data: IdentifyPlantFromImageOutput } | { success: false; error: string }> {
  if (!photoDataUri || !photoDataUri.startsWith('data:image')) {
    return { success: false, error: 'Invalid image data.' };
  }

  try {
    const result = await identifyPlantFromImage({ photoDataUri });
    return { success: true, data: result };
  } catch (e) {
    console.error('API Error:', e);
    // Provide a more user-friendly error message
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { 
      success: false, 
      error: `Failed to identify the plant. ${errorMessage}`
    };
  }
}

export async function diagnosePlantAction(
  input: DiagnosePlantInput
): Promise<{ success: true; data: DiagnosePlantOutput } | { success: false; error: string }> {
  if (!input.photoDataUri || !input.photoDataUri.startsWith('data:image')) {
    return { success: false, error: 'Invalid image data.' };
  }

  try {
    const result = await diagnosePlant(input);
    return { success: true, data: result };
  } catch (e) {
    console.error('AI Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      success: false,
      error: `Failed to diagnose the plant. ${errorMessage}`,
    };
  }
}
