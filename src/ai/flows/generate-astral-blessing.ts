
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
        imagePrompt: z.string().describe("Um prompt de imagem em inglês, conciso e poético, para gerar uma bênção visual que capture a essência da combinação Sol-Lua-Ascendente. O estilo deve ser uma pintura a óleo digital, mística e cinematográfica (8k), focada em símbolos e elementos da natureza, evitando figuras humanas. Ex: 'Cinematic 8k digital oil painting of a majestic lion with a fiery mane (Sun in Leo) swimming in a cosmic ocean of emotion (Moon in Cancer) under a crab-shaped constellation (Ascendant Cancer).'")
    })},
    prompt: `Você é um astrólogo-poeta. Sua tarefa é criar um prompt de imagem em inglês, conciso e poderoso, para gerar uma bênção visual mística. O prompt deve fundir os símbolos arquetípicos do Sol, da Lua e do Ascendente do consulente em uma única cena coesa, no estilo de uma pintura a óleo digital cinematográfica em 8k. Foque nos elementos da natureza, animais e símbolos associados aos signos, evitando figuras humanas.

**Dados do Consulente:**
- **Sol (Essência):** {{sunSign}}
- **Lua (Emoções):** {{moonSign}}
- **Ascendente (Máscara/Caminho):** {{ascendantSign}}

Crie o prompt em inglês.
`,
});


const generateAstralBlessingFlow = ai.defineFlow(
  {
    name: 'generateAstralBlessingFlow',
    inputSchema: GenerateAstralBlessingInputSchema,
    outputSchema: GenerateAstralBlessingOutputSchema,
  },
  async (input) => {
    // 1. Generate the creative image prompt based on the astrological data.
    const { output: promptData } = await astralImagePrompt(input);
    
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
