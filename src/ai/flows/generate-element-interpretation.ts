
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
});
export type GenerateElementInterpretationInput = z.infer<typeof GenerateElementInterpretationInputSchema>;


const ElementInterpretationOutputSchema = z.object({
  element: z.string().describe("The user's element."),
  interpretation: z.string().describe("A detailed and poetic interpretation of the element's influence on the user's sign."),
  advice: z.string().describe("A practical and inspiring piece of advice on how to balance and best express the element's energy."),
});
export type ElementInterpretationOutput = z.infer<typeof ElementInterpretationOutputSchema>;


export async function generateElementInterpretation(input: GenerateElementInterpretationInput): Promise<ElementInterpretationOutput> {
  return generateElementFlow(input);
}

const elementInterpretationPrompt = ai.definePrompt({
  name: 'elementInterpretationPrompt',
  input: { schema: GenerateElementInterpretationInputSchema },
  output: { schema: z.object({
    interpretation: z.string().describe("Uma análise poética e profunda sobre o elemento, explicando suas características, luz e sombra, e como ele se manifesta no signo específico do consulente."),
    advice: z.string().describe("Um conselho prático e inspirador sobre como o consulente pode equilibrar a energia do seu elemento no dia a dia para viver de forma mais autêntica e plena.")
  }) },
  prompt: `Você é uma astróloga-poeta, uma guardiã da sabedoria dos quatro elementos. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}

**Instruções:**

1.  **Análise do Elemento:**
    *   Comece com uma saudação poética ao elemento (ex: "Ah, o Fogo, a centelha divina...").
    *   Descreva a essência do elemento {{element}}: suas qualidades principais (ex: Fogo = ação, paixão; Terra = estabilidade, praticidade; Ar = mente, comunicação; Água = emoção, intuição).
    *   Explique como essa essência se manifesta especificamente através do signo de {{sign}}. (ex: "Em você de {{sign}}, esse Fogo se torna a coragem de iniciar, a chama que lidera...").
    *   Aborde a "luz" e a "sombra" do elemento. (ex: A luz do Ar é a genialidade, a sombra é a dispersão; a luz da Água é a empatia, a sombra é o drama).

2.  **Conselho Prático:**
    *   Ofereça um conselho claro e acionável sobre como o consulente pode equilibrar seu elemento.
    *   Dê exemplos práticos. (ex: Para Terra, o conselho pode ser 'Caminhe descalço na grama'; para Ar, 'Escreva suas ideias para não se perder nelas'; para Fogo, 'Encontre um esporte para canalizar sua energia'; para Água, 'Permita-se chorar para limpar a alma').
    *   A linguagem deve ser inspiradora e encorajadora.

Use uma linguagem rica e simbólica, conectando o consulente à força primordial de seu elemento.
`,
});

const generateElementFlow = ai.defineFlow(
  {
    name: 'generateElementFlow',
    inputSchema: GenerateElementInterpretationInputSchema,
    outputSchema: ElementInterpretationOutputSchema,
  },
  async (input) => {
    
    const { output } = await elementInterpretationPrompt(input);

    if (!output) {
      throw new Error("A IA falhou em gerar a interpretação do elemento.");
    }

    return {
      element: input.element,
      interpretation: output.interpretation,
      advice: output.advice,
    };
  }
);
