'use server';

/**
 * @fileOverview Flow for generating a concise Chinese Horoscope reading and its associated image.
 *
 * - generateChineseHoroscope - A function that initiates the reading.
 * - GenerateChineseHoroscopeInput - The input type for the function.
 * - ChineseHoroscopeOutput - The return type for the function.
 * - GenerateChineseHoroscopeImageInput - Input for the image generation sub-flow.
 * - GenerateChineseHoroscopeImageOutput - Output for the image generation sub-flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { ChineseZodiacData } from '@/services/chineseZodiacService';

// Input for the main flow
const GenerateChineseHoroscopeInputSchema = z.object({
  birthYear: z.number().describe("The user's year of birth."),
  zodiacInfo: z.object({
      animal: z.string(),
      element: z.string(),
      yinYang: z.string(),
  }).describe("The user's Chinese Zodiac information."),
});
export type GenerateChineseHoroscopeInput = z.infer<typeof GenerateChineseHoroscopeInputSchema>;


// Output for the main flow
const ChineseHoroscopeOutputSchema = z.object({
  animal: z.string().describe("O animal do Zodíaco Chinês do usuário."),
  element: z.string().describe("O elemento do Zodíaco Chinês do usuário."),
  personality: z.string().describe("Uma descrição detalhada (pelo menos três parágrafos) da personalidade, combinando o animal e seu elemento."),
  loveCompatibility: z.string().describe("Uma análise detalhada (pelo menos um parágrafo longo) da compatibilidade amorosa, destacando os signos mais e menos compatíveis e explicando o porquê."),
  career: z.string().describe("Uma análise detalhada (pelo menos um parágrafo longo) sobre carreira e trabalho, sugerindo áreas de sucesso e o estilo de trabalho."),
  prediction: z.string().describe("Uma previsão poética e impactante para o ano corrente."),
  imagePrompt: z.string().describe("Um prompt de imagem para gerar uma pintura mística no estilo nanquim (ink wash painting) do animal interagindo com seu elemento. Ex: 'Pintura em nanquim de um leal cão preto (Cão de Água) emergindo de um rio sereno sob um salgueiro-chorão, com a lua cheia refletida na água.'"),
});
export type ChineseHoroscopeOutput = z.infer<typeof ChineseHoroscopeOutputSchema>;


// Input for the image generation flow (now defined here)
export const GenerateChineseHoroscopeImageInputSchema = z.object({
  imagePrompt: z.string().describe("The detailed text prompt for image generation, in English."),
});
export type GenerateChineseHoroscopeImageInput = z.infer<typeof GenerateChineseHoroscopeImageInputSchema>;


// Output for the image generation flow (now defined here)
export const GenerateChineseHoroscopeImageOutputSchema = z.object({
  imageUri: z.string().optional().describe("A data URI of the generated mystical image representing the Chinese Zodiac animal and element."),
});
export type GenerateChineseHoroscopeImageOutput = z.infer<typeof GenerateChineseHoroscopeImageOutputSchema>;


export async function generateChineseHoroscope(input: GenerateChineseHoroscopeInput): Promise<ChineseHoroscopeOutput> {
  return generateChineseHoroscopeFlow(input);
}


const chineseHoroscopePrompt = ai.definePrompt({
  name: 'chineseHoroscopePrompt',
  input: { schema: GenerateChineseHoroscopeInputSchema },
  output: { schema: ChineseHoroscopeOutputSchema },
  prompt: `Você é um sábio mestre da astrologia chinesa. Sua tarefa é criar uma análise profunda e detalhada do Horóscopo Chinês para um consulente.

**Dados do Consulente:**
- **Ano de Nascimento:** {{birthYear}}
- **Animal:** {{zodiacInfo.animal}}
- **Elemento:** {{zodiacInfo.element}}
- **Polaridade:** {{zodiacInfo.yinYang}}

**Instruções (Seja detalhado e poético):**

1.  **'animal':** Retorne o nome do animal: "{{zodiacInfo.animal}}".
2.  **'element':** Retorne o nome do elemento: "{{zodiacInfo.element}}".
3.  **'personality':** Gere uma descrição detalhada em pelo menos três parágrafos substanciais. Explique como a personalidade do **{{zodiacInfo.animal}}** é profundamente influenciada pelo elemento **{{zodiacInfo.element}}**. Fale sobre os pontos fortes, as fraquezas e a dinâmica interna dessa combinação.
4.  **'loveCompatibility':** Gere uma análise detalhada em um parágrafo sobre a compatibilidade amorosa. Mencione os animais de alta compatibilidade (como o Coelho e o Cavalo para o Cão) e os de baixa compatibilidade (como o Dragão para o Cão), explicando o *porquê* dessas dinâmicas.
5.  **'career':** Gere uma análise detalhada em um parágrafo sobre a carreira. Sugira profissões ou áreas onde a pessoa se destacaria e explique como a combinação de seu animal e elemento influencia seu estilo de trabalho e suas ambições.
6.  **'prediction':** Gere uma previsão poética e impactante para o ano corrente, com pelo menos duas frases, baseada na interação do animal do consulente com o animal do ano atual.
7.  **'imagePrompt':** Crie um prompt de imagem, em inglês, para gerar uma pintura mística no estilo "ink wash painting" (nanquim). A imagem deve mostrar o **{{zodiacInfo.animal}}** interagindo artisticamente com seu elemento **{{zodiacInfo.element}}**. Exemplo para Cão de Água: "Mystical ink wash painting of a loyal black Dog emerging from a serene river under a weeping willow tree, full moon reflected in the water." Exemplo para Galo de Metal: "Mystical ink wash painting of a proud Rooster perched on a twisted pine branch, with intricate metallic feathers gleaming in the dawn light."

Use uma linguagem rica, inspiradora e cheia de sabedoria ancestral.
`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateChineseHoroscopeFlow = ai.defineFlow(
  {
    name: 'generateChineseHoroscopeFlow',
    inputSchema: GenerateChineseHoroscopeInputSchema,
    outputSchema: ChineseHoroscopeOutputSchema,
  },
  async (input) => {
    let output;
    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const result = await chineseHoroscopePrompt(input);
        output = result.output;
        break; // Success, exit loop
      } catch (error: any) {
        attempt++;
        if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Chinese horoscope after ${attempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} for Chinese horoscope failed with 503. Retrying in ${attempt}s...`);
        await sleep(attempt * 1000); // Wait 1s, then 2s
      }
    }
    
    if (!output) {
      throw new Error("A IA falhou em gerar a interpretação do Horóscopo Chinês após várias tentativas.");
    }
    return output;
  }
);
