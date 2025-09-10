
'use server';

/**
 * @fileOverview A dedicated server-side flow for generating an image for the Chinese Horoscope.
 * This ensures that client-side components do not import server-only modules like 'fs'.
 *
 * - generateChineseHoroscopeImage - Generates an image based on a text prompt.
 * - GenerateChineseHoroscopeImageInput - The input type for the function.
 * - GenerateChineseHoroscopeImageOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GenerateChineseHoroscopeImageInputSchema = z.object({
  imagePrompt: z.string().describe("The detailed text prompt for image generation, in English."),
});
export type GenerateChineseHoroscopeImageInput = z.infer<typeof GenerateChineseHoroscopeImageInputSchema>;

export const GenerateChineseHoroscopeImageOutputSchema = z.object({
  imageUri: z.string().optional().describe("A data URI of the generated mystical image representing the Chinese Zodiac animal and element."),
});
export type GenerateChineseHoroscopeImageOutput = z.infer<typeof GenerateChineseHoroscopeImageOutputSchema>;

export async function generateChineseHoroscopeImage(input: GenerateChineseHoroscopeImageInput): Promise<GenerateChineseHoroscopeImageOutput> {
  return generateChineseHoroscopeImageFlow(input);
}

const generateChineseHoroscopeImageFlow = ai.defineFlow(
  {
    name: 'generateChineseHoroscopeImageFlow',
    inputSchema: GenerateChineseHoroscopeImageInputSchema,
    outputSchema: GenerateChineseHoroscopeImageOutputSchema,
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

