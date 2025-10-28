'use server';

/**
 * @fileOverview Flow for generating a concise Chinese Horoscope reading and its associated image.
 *
 * - generateChineseHoroscope - A function that initiates the reading.
 */

import { ai } from '@/ai/genkit';
import { getChineseZodiac, type ChineseZodiacData } from '@/services/chineseZodiacService';
import { 
    GenerateChineseHoroscopeInput, 
    GenerateChineseHoroscopeInputSchema, 
    ChineseHoroscopeOutput, 
    ChineseHoroscopeOutputSchema 
} from '@/lib/horoscope-types';
import { z } from 'zod';
import { deductCredit } from '@/services/creditService';

const CHINESE_HOROSCOPE_COST = 4;

export type { GenerateChineseHoroscopeInput, ChineseHoroscopeOutput };


export async function generateChineseHoroscope(input: GenerateChineseHoroscopeInput): Promise<ChineseHoroscopeOutput> {
  return generateChineseHoroscopeFlow(input);
}

// Internal schema to include the current year's zodiac animal
const InternalPromptInputSchema = GenerateChineseHoroscopeInputSchema.omit({ userId: true }).extend({
  currentYearZodiac: z.object({
      animal: z.string(),
      element: z.string(),
      yinYang: z.string(),
  }).describe("The zodiac information for the current year."),
});


const chineseHoroscopePrompt = ai.definePrompt({
  name: 'chineseHoroscopePrompt',
  input: { schema: InternalPromptInputSchema },
  output: { schema: ChineseHoroscopeOutputSchema },
  prompt: `Você é um sábio mestre da astrologia chinesa. Sua tarefa é criar uma análise profunda e detalhada do Horóscopo Chinês para um consulente.

**Dados do Consulente:**
- **Ano de Nascimento:** {{birthYear}}
- **Animal:** {{zodiacInfo.animal}}
- **Elemento:** {{zodiacInfo.element}}
- **Polaridade:** {{zodiacInfo.yinYang}}

**Dados do Ano Corrente:**
- **Animal do Ano:** {{currentYearZodiac.animal}}

**Instruções (Seja detalhado e poético):**

1.  **'animal':** Retorne o nome do animal: "{{zodiacInfo.animal}}".
2.  **'element':** Retorne o nome do elemento: "{{zodiacInfo.element}}".
3.  **'personality':** Gere uma descrição detalhada em pelo menos três parágrafos substanciais. Explique como a personalidade do **{{zodiacInfo.animal}}** é profundamente influenciada pelo elemento **{{zodiacInfo.element}}**. Fale sobre os pontos fortes, as fraquezas e a dinâmica interna dessa combinação.
4.  **'loveCompatibility':** Gere uma análise detalhada em um parágrafo sobre a compatibilidade amorosa. Mencione os animais de alta compatibilidade (como o Coelho e o Cavalo para o Cão) e os de baixa compatibilidade (como o Dragão para o Cão), explicando o *porquê* dessas dinâmicas.
5.  **'career':** Gere uma análise detalhada em um parágrafo sobre a carreira. Sugira profissões ou áreas onde a pessoa se destacaria e explique como a combinação de seu animal e elemento influencia seu estilo de trabalho e suas ambições.
6.  **'prediction':** Gere uma previsão poética e impactante para o ano corrente, com pelo menos duas frases, baseada na interação do animal do consulente ({{zodiacInfo.animal}}) com o animal do ano atual ({{currentYearZodiac.animal}}).
7.  **'imagePrompt':** Crie um prompt de imagem, em inglês, para gerar uma pintura mística e **colorida** no estilo "ink wash painting" (nanquim). A imagem deve mostrar o **{{zodiacInfo.animal}}** interagindo artisticamente com seu elemento **{{zodiacInfo.element}}**. Exemplo para Cão de Água: "Mystical and colorful ink wash painting of a loyal black Dog emerging from a serene blue river under a weeping willow tree, full moon reflected in the water, vibrant colors." Exemplo para Galo de Metal: "Mystical and colorful ink wash painting of a proud Rooster perched on a twisted pine branch, with intricate metallic feathers gleaming in the dawn light, vibrant colors."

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
  async ({ userId, ...input }) => {
    // 1. Deduct credits first
    const deductionResult = await deductCredit(userId, CHINESE_HOROSCOPE_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }

    // 2. Get the current year's zodiac information
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
    const currentDay = String(currentDate.getDate()).padStart(2, '0');
    const todayDateString = `${currentYear}-${currentMonth}-${currentDay}`;
    
    const currentYearZodiac = await getChineseZodiac(todayDateString);

    // 3. Generate content
    let output;
    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const result = await chineseHoroscopePrompt({
          ...input,
          currentYearZodiac, // Add the current year's zodiac info to the prompt
        });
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
