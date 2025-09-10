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
  surprise: z.object({
    type: z.enum(['enigma', 'challenge', 'thought_seed', 'question']),
    text: z.string().describe("The main text of the surprise (the enigma, challenge, question, etc.)."),
    answer: z.string().optional().describe("The answer or reflection to the surprise text. This field should be omitted for Fire element challenges.")
  }).describe("A final, personalized surprise based on the element.")
});
export type ElementInterpretationOutput = z.infer<typeof ElementInterpretationOutputSchema>;


export async function generateElementInterpretation(input: GenerateElementInterpretationInput): Promise<ElementInterpretationOutput> {
  return generateElementFlow(input);
}

// Add a random seed to ensure uniqueness
const PromptInputSchema = GenerateElementInterpretationInputSchema.extend({
  randomSeed: z.number().describe("Um número aleatório para garantir que a surpresa gerada seja única e não repetitiva.")
});

const elementInterpretationPrompt = ai.definePrompt({
  name: 'elementInterpretationPrompt',
  input: { schema: PromptInputSchema },
  output: { schema: z.object({
    interpretation: z.string().describe("Uma análise filosófica e poética sobre o elemento, explicando suas características, luz e sombra, e como ele se manifesta no signo específico do consulente. **Crucialmente, a análise deve mencionar como o planeta regente do decanato ({{decanateRuler}}) tinge ou modifica a expressão desse elemento.** Seja conciso e direto, em um único parágrafo."),
    advice: z.string().describe("Um conselho prático e sábio, inspirado em Sócrates, sobre como o consulente pode equilibrar a energia do seu elemento no dia a dia, mencionando como o elemento oposto pode ajudar nesse equilíbrio. Seja conciso, em um único parágrafo."),
    surprise: z.object({
        type: z.enum(['enigma', 'challenge', 'thought_seed', 'question']),
        text: z.string().describe("O texto principal da surpresa (o enigma, desafio, pergunta, etc.)."),
        answer: z.string().optional().describe("A resposta para a surpresa. DEVE SER OMITIDO se o elemento for Fogo.")
    }).describe("Uma surpresa final, personalizada para o elemento.")
  }) },
  prompt: `Você é um filósofo-astrólogo, um sábio que, como Sócrates, admira a busca pelo equilíbrio e autoconhecimento. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico e na influência do regente de seu decanato. Evite clichês e linguagem vulgar. Inspire-se na busca pela virtude e harmonia. Seja conciso.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}
- **Regente do Decanato:** {{decanateRuler}}
- **Fator de Aleatoriedade:** {{randomSeed}}

**Instruções:**

Gere um objeto com as chaves 'interpretation', 'advice', e 'surprise'.

1.  **'interpretation':**
    *   Em um único parágrafo conciso, descreva a essência do elemento **{{element}}**.
    *   Explique como essa essência se manifesta através do signo de **{{sign}}**.
    *   **Crucialmente, explique como a energia do regente do decanato, {{decanateRuler}}, adiciona uma camada de complexidade a essa expressão.** (ex: "Em você de Áries, esse Fogo se torna a coragem de liderar, mas sendo do decanato regido por Júpiter, sua chama busca um propósito maior, uma expansão filosófica, e não apenas a batalha pela batalha.").

2.  **'advice':**
    *   Em um único parágrafo conciso, ofereça um conselho claro e sábio sobre como o consulente pode equilibrar seu elemento.
    *   **Crucialmente, mencione como o elemento OPOSTO pode ajudar.**
        *   Se for **Fogo** ou **Ar** (yang), invoque qualidades da **Terra** ou **Água** (yin) para trazer calma e introspecção.
        *   Se for **Terra** ou **Água** (yin), invoque qualidades do **Fogo** ou **Ar** (yang) para trazer ação e clareza.
    *   Incentive a auto-observação.

3.  **'surprise' (Objeto):**
    *   Crie uma pequena "surpresa" final baseada no elemento. **Use o fator de aleatoriedade ({{randomSeed}}) para garantir que a pergunta ou desafio seja diferente a cada vez.**
    *   **Se for Fogo:** Defina type='challenge'. Em 'text', crie um desafio de alto impacto, uma frase poderosa que inspire ação e reflexão interna (Ex: "Seu desafio: se a chama da sua paixão queima forte, qual pequeno ato de gentileza você pode realizar hoje para iluminar o caminho de outra pessoa?"). **NÃO GERE UMA RESPOSTA ('answer') para o Fogo.**
    *   **Se for Terra:** Defina type='thought_seed'. Em 'text', uma "semente de pensamento" (Ex: "Sua semente de pensamento: o que é mais pesado, uma montanha de pedras ou uma mente cheia de preocupações?"). Em 'answer', uma resposta reflexiva.
    *   **Se for Ar:** Defina type='enigma'. Em 'text', um enigma clássico (Ex: "Seu enigma: o que quanto mais se tem, menos se vê?"). Em 'answer', a resposta direta.
    *   **Se for Água:** Defina type='question'. Em 'text', uma pergunta poética (Ex: "Sua pergunta: se um rio reflete as estrelas, ele também sente a sede do mar?"). Em 'answer', uma resposta filosófica.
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
      surprise: output.surprise,
    };
  }
);
