
'use server';

import { identifyPlantFromImage, type IdentifyPlantFromImageOutput } from '@/ai/flows/identify-plant-from-image';
import { fetchDetailedPlantInformation, type FetchDetailedPlantInformationInput, type FetchDetailedPlantInformationOutput } from '@/ai/flows/fetch-detailed-plant-information';
import { diagnosePlant, type DiagnosePlantInput, type DiagnosePlantOutput } from '@/ai/flows/diagnose-plant';
import { suggestCrops, type SuggestCropsInput, type SuggestCropsOutput } from '@/ai/flows/suggest-crops';
import { cultivationAdvisor, type CultivationAdvisorInput, type CultivationAdvisorOutput } from '@/ai/flows/cultivation-advisor';
import { suggestCropsWithWeather, type SuggestCropsWithWeatherInput, type SuggestCropsWithWeatherOutput } from '@/ai/flows/suggest-crops-with-weather';
import { askDrFarmer, type DrFarmerInput, type DrFarmerOutput } from '@/ai/flows/dr-farmer-flow';


export async function identifyPlantAction(
  photoDataUri: string
): Promise<{ success: true; data: IdentifyPlantFromImageOutput } | { success: false; error: string }> {
  if (!photoDataUri || !photoDataUri.startsWith('data:image')) {
    return { success: false, error: 'Invalid image data.' };
  }

  try {
    const result = await identifyPlantFromImage({ photoDataUri });
    if (!result.isPlant) {
      return { success: false, error: 'The uploaded image does not appear to be a plant.' };
    }
    return { success: true, data: result };
  } catch (e) {
    console.error('Identification Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during identification.';
    return { success: false, error: errorMessage };
  }
}

export async function fetchDetailsAction(
  input: FetchDetailedPlantInformationInput
): Promise<{ success: true; data: FetchDetailedPlantInformationOutput } | { success: false; error: string }> {
  try {
    const result = await fetchDetailedPlantInformation(input);
    return { success: true, data: result };
  } catch (e) {
    console.error('Fetch Details Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while fetching details.';
    return { success: false, error: errorMessage };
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
    console.error('Diagnosis Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during diagnosis.';
    return {
      success: false,
      error: `Failed to diagnose the plant. ${errorMessage}`,
    };
  }
}

export async function suggestCropsAction(
  input: SuggestCropsInput
): Promise<{ success: true; data: SuggestCropsOutput } | { success: false; error: string }> {
  try {
    const result = await suggestCrops(input);
    return { success: true, data: result };
  } catch (e) {
    console.error('Suggest Crops Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while suggesting crops.';
    return { success: false, error: errorMessage };
  }
}

export async function cultivationAdvisorAction(
  input: CultivationAdvisorInput
): Promise<{ success: true; data: CultivationAdvisorOutput } | { success: false; error: string }> {
  try {
    const result = await cultivationAdvisor(input);
    return { success: true, data: result };
  } catch (e) {
    console.error('Cultivation Advisor Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while getting advice.';
    return { success: false, error: errorMessage };
  }
}

export async function suggestCropsWithWeatherAction(
  input: SuggestCropsWithWeatherInput
): Promise<{ success: true; data: SuggestCropsWithWeatherOutput } | { success: false; error: string }> {
  try {
    const result = await suggestCropsWithWeather(input);
    return { success: true, data: result };
  } catch (e) {
    console.error('Suggest Crops with Weather Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while suggesting crops with weather.';
    return { success: false, error: errorMessage };
  }
}

export async function askDrFarmerAction(
  input: DrFarmerInput
): Promise<{ success: true; data: DrFarmerOutput } | { success: false; error: string }> {
  try {
    const result = await askDrFarmer(input);
    return { success: true, data: result };
  } catch (e) {
    console.error('Dr. Farmer Error:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while asking Dr. Farmer.';
    return { success: false, error: errorMessage };
  }
}
