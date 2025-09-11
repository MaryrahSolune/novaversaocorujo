
'use server';

/**
 * @fileOverview A dedicated server-side flow for generating an image for the Chinese Horoscope.
 * This ensures that client-side components do not import server-only modules.
 *
 * - generateChineseHoroscopeImage - Generates an image based on a text prompt.
 */

import { ai } from '@/ai/genkit';
import { 
    GenerateChineseHoroscopeImageInput, 
    GenerateChineseHoroscopeImageOutput,
    GenerateChineseHoroscopeImageInputSchema,
    GenerateChineseHoroscopeImageOutputSchema
} from '@/lib/horoscope-types'; 

export type { GenerateChineseHoroscopeImageInput, GenerateChineseHoroscopeImageOutput };

export async function generateChineseHoroscopeImage(input: GenerateChineseHoroscopeImageInput): Promise<GenerateChineseHoroscopeImageOutput> {
  return generateChineseHoroscopeImageFlow(input);
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateChineseHoroscopeImageFlow = ai.defineFlow(
  {
    name: 'generateChineseHoroscopeImageFlow',
    inputSchema: GenerateChineseHoroscopeImageInputSchema, // Use imported schema
    outputSchema: GenerateChineseHoroscopeImageOutputSchema, // Use imported schema
  },
  async ({ imagePrompt }) => {
    const maxRetries = 3;
    let attempt = 0;
    
    while (attempt < maxRetries) {
        try {
            const { media } = await ai.generate({
                model: 'googleai/gemini-2.0-flash-preview-image-generation',
                prompt: imagePrompt,
                config: {
                responseModalities: ['TEXT', 'IMAGE'],
                    safetySettings: [
                        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
                    ],
                },
            });
            return {
                imageUri: media?.url,
            };
        } catch (error: any) {
            attempt++;
            if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
                console.error("Error generating Chinese Horoscope image in flow:", error);
                 // Return successfully without an image URI to avoid breaking the client.
                return { imageUri: undefined };
            }
            console.warn(`Attempt ${attempt} for Chinese Horoscope image failed with 503. Retrying in ${attempt}s...`);
            await sleep(attempt * 1000);
        }
    }
    // Fallback if all retries fail
    return { imageUri: undefined };
  }
);
