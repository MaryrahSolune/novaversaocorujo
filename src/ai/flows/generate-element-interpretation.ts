
'use server';

/**
 * @fileOverview Flow for generating a personalized astrological interpretation based on the user's element.
 *
 * - generateElementInterpretation - A function that initiates the interpretation.
 * - GenerateElementInterpretationInput - The input type for the function.
 * - ElementInterpretationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateElementInterpretationInputSchema = z.object({
  sunSign: z.string().describe("The user's Sun sign (e.g., 'Áries')."),
  element: z.string().describe("The user's element (e.g., 'Fogo', 'Terra', 'Ar', 'Água')."),
});
export type GenerateElementInterpretationInput = z.infer<typeof GenerateElementInterpretationInputSchema>;


const ElementInterpretationOutputSchema = z.object({
  interpretation: z.string().describe("A detailed and poetic interpretation of the user's element, explaining its core qualities, strengths, and potential shadows, connecting it to their sun sign."),
  advice: z.string().describe("A practical and inspiring piece of advice on how the user can best work with and balance their element's energy in their daily life."),
});
export type ElementInterpretationOutput = z.infer<typeof ElementInterpretationOutputSchema>;


export async function generateElementInterpretation(input: GenerateElementInterpretationInput): Promise<ElementInterpretationOutput> {
  return generateElementFlow(input);
}


const elementInterpretationPrompt = ai.definePrompt({
  name: 'elementInterpretationPrompt',
  input: { schema: GenerateElementInterpretationInputSchema },
  output: { schema: ElementInterpretationOutputSchema },
  prompt: `Você é uma astróloga-poeta, uma mestra em traduzir a linguagem dos elementos para a alma humana. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, com base em seu elemento astrológico.

**Dados do Consulente:**
- **Signo Solar:** {{sunSign}}
- **Elemento:** {{element}}

**Instruções:**

1.  **Gere a 'interpretation':**
    *   Comece com uma saudação poética ao elemento (ex: "Ah, a chama eterna do Fogo..." ou "A terra firme sob seus pés...").
    *   Descreva a essência do elemento **{{element}}** em pelo menos dois parágrafos. Fale sobre suas qualidades primordiais (ex: para Fogo: paixão, ação, criatividade; para Água: emoção, intuição, fluidez).
    *   Explique como essa energia elemental se manifesta especificamente através do signo de **{{sunSign}}**.
    *   Aborde tanto a luz (os talentos) quanto a sombra (os desafios ou excessos) desse elemento. Por exemplo, o Fogo pode ser inspirador, mas também impulsivo; a Terra pode ser estável, mas também teimosa.

2.  **Gere o 'advice':**
    *   Crie um conselho prático e inspirador, em um parágrafo, sobre como o consulente pode equilibrar a energia do seu elemento.
    *   Sugira uma ação ou uma reflexão. Por exemplo, para Fogo: "Lembre-se de nutrir sua chama com propósito, para que ela ilumine em vez de queimar." Para Água: "Permita que suas águas fluam, mas aprenda a construir margens saudáveis para não se afogar em suas próprias emoções."

Use uma linguagem que seja ao mesmo tempo sábia e acessível.
`,
});

const generateElementFlow = ai.defineFlow(
  {
    name: 'generateElementFlow',
    inputSchema: GenerateElementInterpretationInputSchema,
    outputSchema: ElementInterpretationOutputSchema,
  },
  async (input) => {
    if (!input.sunSign || !input.element) {
        throw new Error("Sun sign and element are required to generate an element interpretation.");
    }
    
    const { output } = await elementInterpretationPrompt(input);

    if (!output) {
      throw new Error("A IA falhou em gerar a interpretação do elemento.");
    }

    return output;
  }
);
