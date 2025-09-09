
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
  surprise: z.object({
    type: z.enum(['enigma', 'challenge', 'thought_seed', 'image']),
    text: z.string().describe("The main text of the surprise (the enigma, challenge, thought seed, or poetic image)."),
    answer: z.string().optional().describe("The answer to the enigma, if the surprise type is 'enigma'.")
  }).describe("A final, personalized surprise based on the element.")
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
    surprise: z.object({
        type: z.enum(['enigma', 'challenge', 'thought_seed', 'image']),
        text: z.string().describe("O texto principal da surpresa (o enigma, desafio, semente de pensamento ou imagem poética)."),
        answer: z.string().optional().describe("A resposta para o enigma, se o tipo de surpresa for 'enigma'.")
    }).describe("Uma surpresa final, personalizada para o elemento.")
  }) },
  prompt: `Você é um filósofo-astrólogo, um sábio que, como Sócrates, admira a busca pelo equilíbrio e autoconhecimento. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico. Evite clichês e linguagem vulgar. Inspire-se na busca pela virtude e harmonia. Seja conciso.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}

**Instruções:**

Gere um objeto com as chaves 'interpretation', 'advice', e 'surprise'.

1.  **'interpretation':**
    *   Em um único parágrafo conciso, descreva a essência do elemento **{{element}}**: suas qualidades principais (luz) e seus excessos (sombra).
    *   Explique como essa essência se manifesta especificamente através do signo de **{{sign}}**. (ex: "Em você de **{{sign}}**, esse Fogo se torna a coragem de liderar...").

2.  **'advice':**
    *   Em um único parágrafo conciso, ofereça um conselho claro e sábio sobre como o consulente pode equilibrar seu elemento.
    *   **Crucialmente, mencione como o elemento OPOSTO pode ajudar.**
        *   Se for **Fogo** ou **Ar** (yang), invoque qualidades da **Terra** ou **Água** (yin) para trazer calma e introspecção.
        *   Se for **Terra** ou **Água** (yin), invoque qualidades do **Fogo** ou **Ar** (yang) para trazer ação e clareza.
    *   Incentive a auto-observação.

3.  **'surprise' (Objeto):**
    *   Crie uma pequena "surpresa" final baseada no elemento, para deixar o consulente com uma reflexão.
    *   **Se for Fogo:** Defina type='challenge'. Em 'text', apresente um pequeno desafio ou uma pergunta que incite à ação (Ex: "Seu desafio: qual pequena chama de coragem você pode acender hoje, mesmo com medo?"). Deixe 'answer' como null.
    *   **Se for Terra:** Defina type='thought_seed'. Em 'text', ofereça uma "semente de pensamento", uma frase curta e sólida para meditação (Ex: "Sua semente de pensamento: a árvore mais forte não é a que desafia o vento, mas a que dança com ele."). Deixe 'answer' como null.
    *   **Se for Ar:** Defina type='enigma'. Em 'text', crie um enigma ou uma questão paradoxal que estimule a mente (Ex: "Seu enigma: o que quanto mais se tem, menos se vê?"). Em 'answer', coloque a resposta (Ex: "A escuridão.").
    *   **Se for Água:** Defina type='image'. Em 'text', pinte uma breve e evocativa imagem poética que capture a essência do elemento (Ex: "Sua imagem para meditar: um rio silencioso que reflete as estrelas, sabendo que seu destino, sem esforço, é o mar."). Deixe 'answer' como null.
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
