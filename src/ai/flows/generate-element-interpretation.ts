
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
  surprise: z.string().describe("A final, personalized surprise based on the element (e.g., an enigma for Air, a poetic image for Water, a challenge for Fire, a seed of thought for Earth).")
});
export type ElementInterpretationOutput = z.infer<typeof ElementInterpretationOutputSchema>;


export async function generateElementInterpretation(input: GenerateElementInterpretationInput): Promise<ElementInterpretationOutput> {
  return generateElementFlow(input);
}

const elementInterpretationPrompt = ai.definePrompt({
  name: 'elementInterpretationPrompt',
  input: { schema: GenerateElementInterpretationInputSchema },
  output: { schema: z.object({
    interpretation: z.string().describe("Uma análise filosófica e poética sobre o elemento, explicando suas características, luz e sombra, e como ele se manifesta no signo específico do consulente. Seja conciso e direto, em um único parágrafo."),
    advice: z.string().describe("Um conselho prático e sábio, inspirado em Sócrates, sobre como o consulente pode equilibrar a energia do seu elemento no dia a dia, mencionando como o elemento oposto pode ajudar nesse equilíbrio. Seja conciso, em um único parágrafo."),
    surprise: z.string().describe("Uma surpresa final, personalizada para o elemento. Se for Fogo, um pequeno desafio. Se for Terra, uma 'semente de pensamento' para meditar. Se for Ar, um enigma. Se for Água, uma imagem poética.")
  }) },
  prompt: `Você é um filósofo-astrólogo, um sábio que, como Sócrates, admira a busca pelo equilíbrio e autoconhecimento. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico. Evite clichês e linguagem vulgar. Inspire-se na busca pela virtude e harmonia. Seja conciso.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}

**Instruções:**

1.  **Análise do Elemento (A Interpretação):**
    *   Em um único parágrafo conciso, descreva a essência do elemento **{{element}}**: suas qualidades principais (luz) e seus excessos (sombra).
    *   Explique como essa essência se manifesta especificamente através do signo de **{{sign}}**. (ex: "Em você de **{{sign}}**, esse Fogo se torna a coragem de liderar...").

2.  **Conselho para o Equilíbrio (O Conselho):**
    *   Em um único parágrafo conciso, ofereça um conselho claro e sábio sobre como o consulente pode equilibrar seu elemento.
    *   **Crucialmente, mencione como o elemento OPOSTO pode ajudar.**
        *   Se for **Fogo** ou **Ar** (yang), invoque qualidades da **Terra** ou **Água** (yin) para trazer calma e introspecção.
        *   Se for **Terra** ou **Água** (yin), invoque qualidades do **Fogo** ou **Ar** (yang) para trazer ação e clareza.
    *   Incentive a auto-observação.

3.  **A Surpresa Final (O Presente Místico):**
    *   Crie uma pequena "surpresa" final baseada no elemento, para deixar o consulente com uma reflexão.
    *   **Se for Fogo:** Apresente um pequeno **desafio** ou uma pergunta que incite à ação. (Ex: "Seu desafio: qual pequena chama de coragem você pode acender hoje, mesmo com medo?")
    *   **Se for Terra:** Ofereça uma **"semente de pensamento"**, uma frase curta e sólida para meditação. (Ex: "Sua semente de pensamento: a árvore mais forte não é a que desafia o vento, mas a que dança com ele.")
    *   **Se for Ar:** Crie um **enigma** ou uma questão paradoxal que estimule a mente. (Ex: "Seu enigma: o que é tão leve que se pode segurar na mente, mas pesado demais para as mãos?")
    *   **Se for Água:** Pinte uma breve e evocativa **imagem poética** que capture a essência do elemento. (Ex: "Sua imagem para meditar: um rio silencioso que reflete as estrelas, sabendo que seu destino, sem esforço, é o mar.")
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
      surprise: output.surprise,
    };
  }
);
