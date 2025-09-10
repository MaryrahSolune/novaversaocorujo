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

const generateChineseHoroscopeImageFlow = ai.defineFlow(
  {
    name: 'generateChineseHoroscopeImageFlow',
    inputSchema: GenerateChineseHoroscopeImageInputSchema, // Use imported schema
    outputSchema: GenerateChineseHoroscopeImageOutputSchema, // Use imported schema
  },
  async ({ imagePrompt }) => {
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
    } catch (error) {
      console.error("Error generating Chinese Horoscope image in flow:", error);
      // Return successfully without an image URI to avoid breaking the client.
      return { imageUri: undefined };
    }
  }
);
