// src/ai/flows/generate-chinese-horoscope.ts
'use server';

/**
 * @fileOverview Flow for generating a concise Chinese Horoscope reading.
 *
 * - generateChineseHoroscope - A function that initiates the reading.
 * - GenerateChineseHoroscopeInput - The input type for the function.
 * - ChineseHoroscopeOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { ChineseZodiacData } from '@/services/chineseZodiacService';

export type GenerateChineseHoroscopeInput = z.infer<typeof GenerateChineseHoroscopeInputSchema>;
const GenerateChineseHoroscopeInputSchema = z.object({
  birthYear: z.number().describe("The user's year of birth."),
  zodiacInfo: z.object({
      animal: z.string(),
      element: z.string(),
      yinYang: z.string(),
  }).describe("The user's Chinese Zodiac information."),
});

export type ChineseHoroscopeOutput = z.infer<typeof ChineseHoroscopeOutputSchema>;
const ChineseHoroscopeOutputSchema = z.object({
  animal: z.string().describe("O animal do Zodíaco Chinês do usuário."),
  element: z.string().describe("O elemento do Zodíaco Chinês do usuário."),
  personality: z.string().describe("Uma descrição concisa e perspicaz da personalidade, combinando o animal e seu elemento."),
  loveCompatibility: z.string().describe("Uma breve análise da compatibilidade amorosa, destacando os signos mais e menos compatíveis."),
  career: z.string().describe("Uma breve análise sobre carreira e trabalho, sugerindo áreas de sucesso."),
  prediction: z.string().describe("Uma previsão curta e impactante para o ano corrente."),
});


export async function generateChineseHoroscope(input: GenerateChineseHoroscopeInput): Promise<ChineseHoroscopeOutput> {
  return generateChineseHoroscopeFlow(input);
}


const chineseHoroscopePrompt = ai.definePrompt({
  name: 'chineseHoroscopePrompt',
  input: { schema: GenerateChineseHoroscopeInputSchema },
  output: { schema: ChineseHoroscopeOutputSchema },
  prompt: `Você é um sábio mestre da astrologia chinesa. Sua tarefa é criar uma análise concisa, mas profunda, do Horóscopo Chinês para um consulente.

**Dados do Consulente:**
- **Ano de Nascimento:** {{birthYear}}
- **Animal:** {{zodiacInfo.animal}}
- **Elemento:** {{zodiacInfo.element}}
- **Polaridade:** {{zodiacInfo.yinYang}}

**Instruções (Seja conciso e direto em cada item):**

1.  **'animal':** Retorne o nome do animal: "{{zodiacInfo.animal}}".
2.  **'element':** Retorne o nome do elemento: "{{zodiacInfo.element}}".
3.  **'personality':** Gere uma descrição de 2-3 frases sobre a personalidade do **{{zodiacInfo.animal}} de {{zodiacInfo.element}}**. Explique como o elemento (ex: Fogo) modifica as características do animal (ex: Tigre).
4.  **'loveCompatibility':** Gere uma descrição de 1-2 frases sobre a compatibilidade amorosa. Mencione 1 ou 2 animais de alta compatibilidade e 1 de baixa compatibilidade.
5.  **'career':** Gere uma descrição de 1-2 frases sobre a carreira, sugerindo 2-3 profissões ou áreas onde a pessoa se destacaria.
6.  **'prediction':** Gere uma previsão curta e poética (máximo 2 frases) para o ano corrente, baseada na interação do animal do consulente com o animal do ano atual.

Use uma linguagem clara, inspiradora e direta ao ponto.
`,
});

const generateChineseHoroscopeFlow = ai.defineFlow(
  {
    name: 'generateChineseHoroscopeFlow',
    inputSchema: GenerateChineseHoroscopeInputSchema,
    outputSchema: ChineseHoroscopeOutputSchema,
  },
  async (input) => {
    // A lógica de retry pode ser adicionada aqui se necessário.
    const { output } = await chineseHoroscopePrompt(input);
    if (!output) {
      throw new Error("A IA falhou em gerar a interpretação do Horóscopo Chinês.");
    }
    return output;
  }
);
