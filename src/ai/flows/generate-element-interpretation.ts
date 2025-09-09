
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
    interpretation: z.string().describe("Uma análise filosófica e poética sobre o elemento, explicando suas características, luz e sombra, e como ele se manifesta no signo específico do consulente."),
    advice: z.string().describe("Um conselho prático e sábio, inspirado em Sócrates, sobre como o consulente pode equilibrar a energia do seu elemento no dia a dia, mencionando como o elemento oposto pode ajudar nesse equilíbrio.")
  }) },
  prompt: `Você é um filósofo-astrólogo, um sábio que, como Sócrates, admira a busca pelo equilíbrio e autoconhecimento. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico. Evite clichês e linguagem vulgar. Inspire-se na busca pela virtude e harmonia.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}

**Instruções:**

1.  **Análise do Elemento (A Interpretação):**
    *   Comece com uma saudação filosófica ao elemento (ex: "Contemplemos o Fogo, a centelha divina da ação...").
    *   Descreva a essência do elemento **{{element}}**: suas qualidades principais (luz) e seus excessos (sombra). Por exemplo, a luz do Fogo é a coragem, a sombra é a impulsividade; a luz da Terra é a estabilidade, a sombra é a inércia; a luz do Ar é a razão, a sombra é a dispersão; a luz da Água é a empatia, a sombra é o sentimentalismo excessivo.
    *   Explique como essa essência se manifesta especificamente através do signo de **{{sign}}**. (ex: "Em você de **{{sign}}**, esse Fogo se torna a coragem de liderar..."). Seja profundo e evite generalidades.

2.  **Conselho para o Equilíbrio (O Conselho):**
    *   Ofereça um conselho claro e sábio sobre como o consulente pode equilibrar seu elemento.
    *   **Crucialmente, mencione como o elemento OPOSTO pode ajudar.**
        *   Se o elemento for **Fogo** ou **Ar** (yang, expansivo), o conselho deve invocar as qualidades da **Terra** ou **Água** (yin, receptivo) para trazer calma, profundidade e introspecção. (Ex: "Para que sua chama não se consuma, busque a serenidade da Água. Antes de agir, mergulhe em suas emoções...").
        *   Se o elemento for **Terra** ou **Água** (yin, receptivo), o conselho deve invocar as qualidades do **Fogo** ou **Ar** (yang, expansivo) para trazer ação, clareza e extroversão. (Ex: "Para que suas águas não se tornem um pântano, busque a clareza do Ar. Racionalize seus sentimentos, comunique-os...").
    *   Dê exemplos práticos e filosóficos. Incentive a auto-observação e o autoconhecimento.

Use uma linguagem rica e simbólica, conectando o consulente à força primordial de seu elemento de uma maneira equilibrada e sábia.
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
