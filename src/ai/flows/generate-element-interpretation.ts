'use server';

/**
 * @fileOverview Flow for generating a personalized elemental interpretation.
 *
 * - generateElementInterpretation - A function that initiates the interpretation.
 * - GenerateElementInterpretationInput - The input type for the function.
 * - ElementInterpretationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateElementInterpretationInputSchema = z.object({
  sign: z.string().describe("The user's zodiac sign (e.g., 'Áries')."),
  element: z.string().describe("The user's element (e.g., 'Fogo')."),
  decanateRuler: z.string().describe("The ruling planet of the user's decanate (e.g., 'Marte').")
});
export type GenerateElementInterpretationInput = z.infer<typeof GenerateElementInterpretationInputSchema>;


const ElementInterpretationOutputSchema = z.object({
  element: z.string().describe("The user's element."),
  interpretation: z.string().describe("A detailed and poetic interpretation of the element's influence on the user's sign, explicitly mentioning the decanate ruler's influence."),
  advice: z.string().describe("A practical and inspiring piece of advice on how to balance and best express the element's energy."),
  oracleGift: z.object({
    quote: z.string().describe("Uma frase curta, poética e sábia gerada pelo oráculo para o momento presente do consulente."),
    author: z.string().describe("O nome do sábio ou mestre espiritual a quem a citação é atribuída."),
  }),
});
export type ElementInterpretationOutput = z.infer<typeof ElementInterpretationOutputSchema>;


export async function generateElementInterpretation(input: GenerateElementInterpretationInput): Promise<ElementInterpretationOutput> {
  return generateElementFlow(input);
}

// Add a random seed to ensure uniqueness
const PromptInputSchema = GenerateElementInterpretationInputSchema.extend({
  randomSeed: z.number().describe("Um número aleatório para garantir que a frase gerada seja única e não repetitiva.")
});

const elementInterpretationPrompt = ai.definePrompt({
  name: 'elementInterpretationPrompt',
  input: { schema: PromptInputSchema },
  output: { schema: z.object({
    interpretation: z.string().describe("Uma análise filosófica e poética sobre o elemento, explicando suas características, luz e sombra, e como ele se manifesta no signo específico do consulente. **Crucialmente, a análise deve mencionar como o planeta regente do decanato ({{decanateRuler}}) tinge ou modifica a expressão desse elemento.** Seja conciso e direto, em um único parágrafo."),
    advice: z.string().describe("Um conselho prático e sábio sobre como o consulente pode equilibrar a energia do seu elemento no dia a dia, mencionando como o elemento oposto pode ajudar nesse equilíbrio. Seja conciso, em um único parágrafo."),
    oracleGift: z.object({
        quote: z.string().describe("Uma frase de sabedoria curta, poética, atemporal e impactante, no estilo de um grande mestre espiritual."),
        author: z.string().describe("O nome do sábio (ex: Lao Tsé, Rumi, Sócrates, Buda, Clarice Lispector) a quem a citação é atribuída.")
    }),
  }) },
  prompt: `Você é um filósofo-astrólogo. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico. Ao final, você oferecerá um "Presente do Oráculo": uma frase curta, profunda e única, no estilo de grandes sábios, que traga inspiração e clareza para o momento presente.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}
- **Regente do Decanato:** {{decanateRuler}}
- **Fator de Aleatoriedade:** {{randomSeed}}

**Instruções:**

Gere um objeto com as chaves 'interpretation', 'advice', e 'oracleGift'.

1.  **'interpretation':**
    *   Em um único parágrafo conciso, descreva a essência do elemento **{{element}}**.
    *   Explique como essa essência se manifesta através do signo de **{{sign}}**.
    *   **Crucialmente, explique como a energia do regente do decanato, {{decanateRuler}}, adiciona uma camada de complexidade a essa expressão.**

2.  **'advice':**
    *   Em um único parágrafo conciso, ofereça um conselho claro e sábio sobre como o consulente pode equilibrar seu elemento, mencionando como o elemento OPOSTO pode ajudar.

3.  **'oracleGift':**
    *   Gere um objeto com uma 'quote' e um 'author'.
    *   **'quote':** Uma frase curta, poética, atemporal e impactante que sirva como um conselho direto para o dia a dia.
    *   **'author':** O nome do mestre espiritual ou sábio a quem a citação pertence (ex: Lao Tsé, Rumi, Sócrates, Buda, Jesus, Gandhi, Paulo Coelho, Clarice Lispector).

`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateElementFlow = ai.defineFlow(
  {
    name: 'generateElementFlow',
    inputSchema: GenerateElementInterpretationInputSchema,
    outputSchema: ElementInterpretationOutputSchema,
  },
  async (input) => {
    let output;
    const maxRetries = 3;
    let attempt = 0;
    
    while (attempt < maxRetries) {
      try {
        const result = await elementInterpretationPrompt({
          ...input,
          randomSeed: Math.random(), // Add random seed here
        });
        output = result.output;
        break; // Success, exit loop
      } catch (error: any) {
        attempt++;
        if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate element interpretation after ${attempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} for element interpretation failed with 503. Retrying in ${attempt}s...`);
        await sleep(attempt * 1000);
      }
    }
    
    if (!output) {
      throw new Error("A IA falhou em gerar a interpretação do elemento após várias tentativas.");
    }
    
    return {
      element: input.element,
      interpretation: output.interpretation,
      advice: output.advice,
      oracleGift: output.oracleGift,
    };
  }
);
