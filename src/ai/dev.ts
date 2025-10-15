'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/fetch-detailed-plant-information.ts';
import '@/ai/flows/identify-plant-from-image.ts';
import '@/ai/flows/diagnose-plant.ts';
import '@/ai/flows/suggest-crops.ts';
import '@/ai/flows/suggest-crops-with-weather.ts';
