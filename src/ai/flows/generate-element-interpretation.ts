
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
    type: z.enum(['enigma', 'challenge', 'thought_seed', 'image', 'question']), // Added question
    text: z.string().describe("The main text of the surprise (the enigma, challenge, question, etc.)."),
    answer: z.string().describe("The answer or reflection to the surprise text.")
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
    interpretation: z.string().describe("Uma análise filosófica e poética sobre o elemento, explicando suas características, luz e sombra, e como ele se manifesta no signo específico do consulente. Seja conciso e direto, em um único parágrafo."),
    advice: z.string().describe("Um conselho prático e sábio, inspirado em Sócrates, sobre como o consulente pode equilibrar a energia do seu elemento no dia a dia, mencionando como o elemento oposto pode ajudar nesse equilíbrio. Seja conciso, em um único parágrafo."),
    surprise: z.object({
        type: z.enum(['enigma', 'challenge', 'thought_seed', 'image', 'question']),
        text: z.string().describe("O texto principal da surpresa (o enigma, desafio, pergunta, etc.)."),
        answer: z.string().describe("A resposta para a surpresa. NUNCA deixe este campo nulo. Se for um desafio, a resposta pode ser um conselho ou reflexão sobre ele.")
    }).describe("Uma surpresa final, personalizada para o elemento, SEMPRE com uma pergunta e uma resposta.")
  }) },
  prompt: `Você é um filósofo-astrólogo, um sábio que, como Sócrates, admira a busca pelo equilíbrio e autoconhecimento. Sua tarefa é criar uma análise profunda e um conselho prático para um consulente, baseando-se em seu elemento astrológico. Evite clichês e linguagem vulgar. Inspire-se na busca pela virtude e harmonia. Seja conciso.

**Dados do Consulente:**
- **Signo:** {{sign}}
- **Elemento:** {{element}}
- **Fator de Aleatoriedade:** {{randomSeed}}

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
    *   Crie uma pequena "surpresa" final baseada no elemento. **Ela deve SEMPRE ter uma pergunta ('text') e uma resposta ('answer').**
    *   **IMPORTANTE: Use o fator de aleatoriedade ({{randomSeed}}) para garantir que o enigma ou desafio seja diferente a cada vez. NÃO repita os mesmos enigmas.**
    *   **Se for Fogo:** Defina type='challenge'. Em 'text', um desafio (Ex: "Seu desafio: qual pequena chama de coragem você pode acender hoje, mesmo com medo?"). Em 'answer', uma reflexão inspiradora (Ex: "Qualquer uma que ilumine o próximo passo, por menor que seja.").
    *   **Se for Terra:** Defina type='thought_seed'. Em 'text', uma "semente de pensamento" (Ex: "Sua semente de pensamento: o que é mais pesado, uma montanha de pedras ou uma mente cheia de preocupações?"). Em 'answer', a resposta reflexiva (Ex: "A mente. Porque as pedras podem ser movidas; as preocupações nos paralisam por dentro.").
    *   **Se for Ar:** Defina type='enigma'. Em 'text', um enigma clássico (Ex: "Seu enigma: o que quanto mais se tem, menos se vê?"). Em 'answer', a resposta direta (Ex: "A escuridão.").
    *   **Se for Água:** Defina type='question'. Em 'text', uma pergunta poética (Ex: "Sua pergunta: se um rio reflete as estrelas, ele também sente a sede do mar?"). Em 'answer', uma resposta filosófica (Ex: "Sim, pois toda água conhece o caminho de volta para casa.").
`,
});

const generateElementFlow = ai.defineFlow(
  {
    name: 'generateElementFlow',
    inputSchema: GenerateElementInterpretationInputSchema,
    outputSchema: ElementInterpretationOutputSchema,
  },
  async (input) => {
    
    const { output } = await elementInterpretationPrompt({
      ...input,
      randomSeed: Math.random(), // Add random seed here
    });

    if (!output) {
      throw new Error("A IA falhou em gerar a interpretação do elemento.");
    }

    // Ensure there is always a valid answer.
    if (!output.surprise.answer) {
        output.surprise.answer = "A reflexão é a sua própria jornada de descoberta.";
    }

    return {
      element: input.element,
      interpretation: output.interpretation,
      advice: output.advice,
      surprise: output.surprise,
    };
  }
);
