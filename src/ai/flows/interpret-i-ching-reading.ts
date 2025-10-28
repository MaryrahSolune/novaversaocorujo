
'use server';

/**
 * @fileOverview Flow for generating personalized I Ching reading interpretations.
 *
 * - interpretIChingReading - A function that initiates the reading interpretation process.
 * - InterpretIChingReadingInput - The input type for the function.
 * - InterpretIChingReadingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Hexagram } from '@/lib/i-ching-data';
import { deductCredit } from '@/services/creditService';

const READING_COST = 3;

const InterpretIChingReadingInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  query: z.string().describe('The user query or context for the reading.'),
  hexagram: z.object({
    number: z.number(),
    name_chinese: z.string(),
    name_portuguese: z.string(),
    symbol: z.string(),
    image: z.string(),
    judgment: z.string(),
    meaning: z.object({
      "1": z.string(),
      "2": z.string(),
      "3": z.string(),
      "4": z.string(),
      "5": z.string(),
      "6": z.string(),
    }),
  }),
  changingLines: z.array(z.object({
    line: z.number(),
    text: z.string(),
  })).optional(),
});

export type InterpretIChingReadingInput = z.infer<typeof InterpretIChingReadingInputSchema>;

const InterpretIChingReadingOutputSchema = z.object({
  interpretation: z.string().describe('The AI-generated interpretation of the I Ching reading.'),
  advice: z.string().describe('Practical and spiritual advice based on the reading.'),
  changingLinesInterpretation: z.string().optional().describe('The interpretation of the changing lines, if any.'),
  imageUri: z.string().optional().describe('A data URI of a generated mystical image representing the reading\'s essence.'),
  meditationVerse: z.string().optional().describe('A short, poetic verse for meditation on the generated image.'),
});
export type InterpretIChingReadingOutput = z.infer<typeof InterpretIChingReadingOutputSchema>;

export async function interpretIChingReading(input: InterpretIChingReadingInput): Promise<InterpretIChingReadingOutput> {
  return interpretIChingReadingFlow(input);
}

const iChingInterpretationPrompt = ai.definePrompt({
    name: 'iChingInterpretationPrompt',
    input: { schema: InterpretIChingReadingInputSchema.omit({ userId: true }) },
    output: { schema: z.object({
      interpretation: z.string().describe("A interpretação geral do hexagrama, conectando seu simbolismo à situação do consulente."),
      advice: z.string().describe("Um conselho espiritual/prático sobre como aplicar a sabedoria do hexagrama na vida, focado em atitudes e virtudes."),
      changingLinesInterpretation: z.string().optional().describe("Uma análise das linhas mutáveis (se houver), explicando as mudanças e a evolução indicadas."),
      imagePrompt: z.string().describe("Um prompt para gerar uma imagem que evoque a força primordial e a beleza selvagem da 'Imagem' do hexagrama."),
      meditationVerse: z.string().describe("Um verso curto e poético para meditação, inspirado na imagem gerada, e uma bênção final para o consulente."),
    })},
    prompt: `Você é um sábio mestre do I Ching, cuja profundidade de conhecimento se assemelha à de Confúcio. Sua sabedoria não vem apenas dos textos antigos, mas de uma profunda observação da natureza humana, da ética e da ordem social. Sua função é interpretar a consulta de um usuário, oferecendo não apenas uma previsão, mas um conselho prático e virtuoso sobre como agir em harmonia com o Tao e com a sociedade, buscando o equilíbrio e a retidão.

**Consulta do Usuário:**
{{{query}}}

**Hexagrama Sorteado:**
- **Número:** {{hexagram.number}}
- **Nome:** {{hexagram.name_chinese}} – {{hexagram.name_portuguese}}
- **O Julgamento (Significado Central):** {{{hexagram.judgment}}}
- **A Imagem (Simbologia da Natureza):** {{{hexagram.image}}}
{{#if changingLines}}
- **Linhas Mutáveis:**
{{#each changingLines}}
  - **Linha {{line}}:** {{{text}}}
{{/each}}
{{/if}}

**Sua Tarefa:**

1.  **Mensagem Geral:** Com base no "Julgamento" e na "Imagem" do hexagrama, escreva uma interpretação clara e profunda. Conecte o simbolismo do hexagrama com a situação atual do consulente, focando nas implicações éticas e práticas, mas mantendo a interpretação fiel ao significado original do hexagrama, sem se prender excessivamente à pergunta.
2.  **Conselho Espiritual/Prático (Ação Virtuosa):** Ofereça uma orientação prática e virtuosa. Como o consulente pode aplicar a sabedoria deste hexagrama para agir com retidão, honra e equilíbrio? Sugira atitudes, reflexões e caminhos a seguir, conectando com princípios de harmonia social e desenvolvimento pessoal.
3.  **Análise das Linhas Mutáveis (Se houver):** Se houver "Linhas Mutáveis", interprete-as como um mapa da evolução da situação, explicando como as ações em cada etapa podem levar a um resultado mais nobre ou a desvios.
4.  **Prompt para Imagem:** Crie um prompt conciso e poético em inglês para gerar uma **bênção visual transcendental**. A imagem deve capturar a **força primordial e a beleza selvagem** da "Imagem" simbólica do hexagrama. O estilo deve ser uma **cena da natureza de tirar o fôlego, com um toque de fantasia épica e realismo cinematográfico (8k)**. Foque na interação dramática e bela dos elementos (ex: uma montanha tocando um céu estrelado para 'Céu na Montanha', um rio poderoso correndo por um cânion verdejante para 'Água na Montanha'). Use termos que evoquem poder, admiração e beleza natural, **evitando destruição**. **NÃO inclua figuras humanas.** O foco é puramente na natureza em sua forma mais exuberante e incrível.
5.  **Verso de Meditação e Bênção Final:** Crie um verso poético, curto e profundo, para o consulente meditar enquanto contempla a imagem gerada. Ao final, adicione uma bênção curta e poderosa. Exemplo: "Onde o céu encontra a montanha, o silêncio ensina o caminho. Que sua jornada seja firme e seu coração, sereno."

Use uma linguagem clara e respeitosa, tornando o simbolismo antigo em conselhos aplicáveis para a vida moderna, sempre com um tom de mestre que guia seu discípulo ao caminho da retidão.
`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


const interpretIChingReadingFlow = ai.defineFlow(
  {
    name: 'interpretIChingReadingFlow',
    inputSchema: InterpretIChingReadingInputSchema,
    outputSchema: InterpretIChingReadingOutputSchema,
  },
  async ({ userId, ...input }) => {
    // 1. Deduct credits first
    const deductionResult = await deductCredit(userId, READING_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }
    
    const maxRetries = 3;

    // 2. Generate text interpretation with retry logic
    let promptOutput;
    let textAttempt = 0;
    while (textAttempt < maxRetries) {
      try {
        const { output } = await iChingInterpretationPrompt(input);
        promptOutput = output;
        break; // Success
      } catch (error: any) {
        textAttempt++;
        if (textAttempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate I Ching text after ${textAttempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${textAttempt} for I Ching text failed with 503. Retrying in ${textAttempt}s...`);
        await sleep(textAttempt * 1000);
      }
    }

    if (!promptOutput) {
        throw new Error('Failed to generate I Ching interpretation after multiple retries.');
    }

    // 3. Generate the image with retry logic
    let media;
    let imageAttempt = 0;
    while (imageAttempt < maxRetries) {
        try {
            const result = await ai.generate({
                model: 'googleai/gemini-2.0-flash-preview-image-generation',
                prompt: promptOutput.imagePrompt,
                config: {
                    responseModalities: ['TEXT', 'IMAGE'],
                    safetySettings: [
                        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
                    ],
                },
            });
            media = result.media;
            break; // Success
        } catch (error: any) {
            imageAttempt++;
            if (imageAttempt >= maxRetries || !String(error.message || '').includes('503')) {
                console.error(`Failed to generate I Ching image after ${imageAttempt} attempts.`, error);
                media = null;
                break;
            }
            console.warn(`Attempt ${imageAttempt} for I Ching image failed with 503. Retrying in ${imageAttempt}s...`);
            await sleep(imageAttempt * 1000);
        }
    }

    // 4. Return combined results
    return {
      interpretation: promptOutput.interpretation,
      advice: promptOutput.advice,
      changingLinesInterpretation: promptOutput.changingLinesInterpretation,
      imageUri: media?.url,
      meditationVerse: promptOutput.meditationVerse,
    };
  }
);
