
'use server';

import { identifyPlantFromImage, type IdentifyPlantFromImageOutput } from '@/ai/flows/identify-plant-from-image';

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
    console.error('AI Error:', e);
    // Provide a more user-friendly error message
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { 
      success: false, 
      error: `Failed to identify the plant. ${errorMessage}`
    };
  }
}
