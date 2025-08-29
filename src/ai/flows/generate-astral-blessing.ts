
'use server';

/**
 * @fileOverview Flow for generating a personalized astrological blessing image.
 *
 * - generateAstralBlessing - A function that initiates the image generation process.
 * - GenerateAstralBlessingInput - The input type for the function.
 * - GenerateAstralBlessingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateAstralBlessingInputSchema = z.object({
  sunSign: z.string().describe("The user's Sun sign (e.g., 'Áries')."),
  moonSign: z.string().describe("The user's Moon sign (e.g., 'Leão')."),
  ascendantSign: z.string().describe("The user's Ascendant sign (e.g., 'Câncer')."),
});
export type GenerateAstralBlessingInput = z.infer<typeof GenerateAstralBlessingInputSchema>;

const GenerateAstralBlessingOutputSchema = z.object({
  imageUri: z.string().optional().describe("A data URI of a generated mystical image representing the user's core astrological energies."),
});
export type GenerateAstralBlessingOutput = z.infer<typeof GenerateAstralBlessingOutputSchema>;

export async function generateAstralBlessing(input: GenerateAstralBlessingInput): Promise<GenerateAstralBlessingOutput> {
  return generateAstralBlessingFlow(input);
}

const astralImagePrompt = ai.definePrompt({
    name: 'astralImagePrompt',
    input: { schema: GenerateAstralBlessingInputSchema },
    output: { schema: z.object({
        imagePrompt: z.string().describe("A poetic and concise image prompt in English to generate a visual blessing capturing the essence of the Sun-Moon-Ascendant combination. The style must be a mystical, cosmic, and cinematic (8k) digital oil painting. The MAIN SUBJECT MUST be the animal/symbol of the SUN SIGN. Example: 'Cinematic 8k digital oil painting of a majestic LION with a cosmic mane of stars (Sun in Leo), roaring towards a luminous full moon in the background (Moon), under a glowing crab-shaped constellation in the cosmic sky (Ascendant Cancer).'")
    })},
    prompt: `You are a poet-astrologer. Your task is to create a powerful and concise image prompt in English to generate a mystical visual blessing. The prompt must merge the archetypal symbols of the user's Sun, Moon, and Ascendant signs into a single, cohesive, cosmic scene. The style should be a cinematic 8k digital oil painting.

**Crucial Instructions:**
- **TOP PRIORITY:** The main subject of the image MUST be the animal or core symbol of the user's **Sun Sign**. This is the most important rule.
- The scene MUST be cosmic and celestial.
- It MUST incorporate visual representations of the Sun and the Moon.
- The Ascendant sign should be represented as a background element, like a glowing constellation or a subtle atmospheric effect.
- Avoid generic human figures. The focus is on the cosmic and symbolic representation of the signs.

**User's Data:**
- **Sun (Main Subject):** {{sunSign}}
- **Moon (Secondary Element, e.g., in the sky):** {{moonSign}}
- **Ascendant (Background Element, e.g., constellation):** {{ascendantSign}}

Create the image prompt in English, ensuring it follows all instructions to generate a truly astrological and cosmic image where the Sun sign is the undeniable protagonist.
`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateAstralBlessingFlow = ai.defineFlow(
  {
    name: 'generateAstralBlessingFlow',
    inputSchema: GenerateAstralBlessingInputSchema,
    outputSchema: GenerateAstralBlessingOutputSchema,
  },
  async (input) => {
    // 1. Generate the creative image prompt based on the astrological data.
    let promptData;
    const maxRetries = 3;
    let attempt = 0;
     while (attempt < maxRetries) {
        try {
            const { output } = await astralImagePrompt(input);
            promptData = output;
            break; // Success, exit loop
        } catch (error: any) {
            attempt++;
            if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
                console.error(`Failed to generate astral prompt after ${attempt} attempts.`, error);
                throw error;
            }
            console.warn(`Attempt ${attempt} failed with 503. Retrying in ${attempt}s...`);
            await sleep(attempt * 1000); // Wait 1s, then 2s
        }
    }
    
    if (!promptData || !promptData.imagePrompt) {
        throw new Error("Failed to generate a creative prompt for the astral image.");
    }
    
    // 2. Generate the image using the dynamically created prompt.
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: promptData.imagePrompt,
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

    // 3. Return the image URI.
    return {
      imageUri: media?.url,
    };
  }
);
