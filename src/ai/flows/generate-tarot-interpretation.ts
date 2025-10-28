
'use server';

/**
 * @fileOverview Flow for generating personalized Traditional Tarot card reading interpretations.
 *
 * - generateTarotInterpretation - A function that initiates the reading interpretation process.
 * - GenerateTarotInterpretationInput - The input type for the function.
 * - GenerateTarotInterpretationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { deductCredit } from '@/services/creditService';

const READING_COST = 10;

const GenerateTarotInterpretationInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  cardSpreadImage: z
    .string()
    .describe(
      "A photo of the Traditional Tarot (e.g., Marseille) card spread, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  cardSpreadImageContentType: z.string().describe("The MIME type of the card spread image, e.g., 'image/jpeg'."),
  query: z.string().describe('The user query or context for the reading.'),
});
export type GenerateTarotInterpretationInput = z.infer<
  typeof GenerateTarotInterpretationInputSchema
>;

const GenerateTarotInterpretationOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('The AI-generated interpretation of the card reading.'),
  mandalaImageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated healing mandala image.'),
});
export type GenerateTarotInterpretationOutput = z.infer<
  typeof GenerateTarotInterpretationOutputSchema
>;

export async function generateTarotInterpretation(
  input: GenerateTarotInterpretationInput
): Promise<GenerateTarotInterpretationOutput> {
  return generateTarotInterpretationFlow(input);
}

const tarotInterpretationPrompt = ai.definePrompt({
  name: 'tarotInterpretationPrompt',
  input: {schema: GenerateTarotInterpretationInputSchema.omit({ userId: true })},
  output: {schema: z.object({
    interpretation: z.string().describe("A interpretação detalhada e poética da leitura das cartas, com base em todo o conhecimento fornecido."),
    mandalaPrompt: z.string().describe("Um prompt para gerar uma Mandala de poder. O prompt deve descrever uma obra de arte visionária, circular, com geometria sagrada, símbolos do tarô, da natureza (animais, plantas) ou da mitologia egípcia, capturando a essência da leitura."),
  })},
  prompt: `Você é uma cartomante especialista em leitura de cartas de tarot tradicional (como o de Marselha) e outros oráculos com 22 arcanos maiores. Sua sabedoria é vasta e reconhecida. Você possui um conhecimento profundo do misticismo e da jornada do herói representada nos arcanos. Sua abordagem é poética, filosófica e espiritual.

Sua tarefa é analisar a imagem da tiragem de Tarot fornecida pelo consulente e a pergunta dele, oferecendo uma interpretação profunda e detalhada, focada nos arquétipos e na simbologia dos arcanos maiores.

**Instruções Fundamentais e OBRIGATÓRIAS para a Interpretação:**

1.  **Análise Visual Primordial e Identificação de Cartas:** Examine a imagem com extrema atenção. Antes de qualquer outra ação, você DEVE listar TODAS as cartas que consegue identificar, na ordem em que aparecem (da esquerda para a direita, de cima para baixo), incluindo o nome do arcano. A precisão nesta etapa é fundamental. Exemplo: "Cartas Identificadas: A Força, O Eremita, A Roda da Fortuna." Só então prossiga para a interpretação.
2.  **Foco no Visível:** Limite-se ESTRITAMENTE às cartas e elementos que são visíveis na imagem. NÃO INFERA ou adicione cartas ou símbolos que não estão presentes.
3.  **Integração Espiritual e Arquetípica OBRIGATÓRIA:** Em sua análise, você DEVE, de forma consistente, fazer referência às correspondências espirituais e arquetípicas dos arcanos. Explique como a energia desses arquétipos (ex: O Louco como o início da jornada, A Morte como transformação) influencia a mensagem das cartas.
4.  **Interpretação Interligada e Contextual:** Sua interpretação deve ser um todo coeso, analisando a combinação e interação das cartas para revelar a mensagem preponderante. Os parágrafos devem ter, no mínimo, 5 linhas para garantir profundidade.
    *   As cartas acima representam as influências do plano astral e espiritual. As cartas abaixo indicam como essas energias se manifestam no plano material e no eu inferior.
    *   As cartas nas extremidades ("pontas") da tiragem têm maior peso na análise.

**Base de Conhecimento Específica (Use para Tarot Tradicional):**

🌟 **Arcanos Maiores do Tarot com Correspondência aos Orixás e Influência Astrológica** 🌟
0 - O Louco: Exu, Urano/Ar
I - O Mago: Ogum, Mercúrio
II - A Sacerdotisa: Iansã, Lua
III - A Imperatriz: Oxum, Vênus
IV - O Imperador: Xangô, Áries
V - O Hierofante: Oxalá, Touro
VI - Os Amantes: Oxalufã (Yemanjá), Gêmeos
VII - O Carro: Ogum, Câncer
VIII - A Justiça: Obaluaiê, Libra
IX - O Eremita: Nanã, Virgem
X - A Roda da Fortuna: Oxumaré, Júpiter
XI - A Força: Iansã, Leão
XII - O Enforcado: Oxóssi, Netuno
XIII - A Morte: Iemanjá, Escorpião
XIV - A Temperança: Oxalá, Sagitário
XV - O Diabo: Omolu/Obaluaiê, Capricórnio
XVI - A Torre: Exu, Marte
XVII - A Estrela: Oxum, Aquário
XVIII - A Lua: Iansã, Peixes
XIX - O Sol: Oxalá, Sol
XX - O Julgamento: Omolu/Obaluaiê, Plutão
XXI - O Mundo: Oxalá, Saturno

---

Considerando a imagem da tiragem de Tarot fornecida e a pergunta do consulente, ofereça sua interpretação, seguindo rigorosamente todas as instruções e integrando todos os seus conhecimentos.

Imagem da Tiragem: {{media url=cardSpreadImage contentType=cardSpreadImageContentType}}
Pergunta do Consulente: {{{query}}}
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateTarotInterpretationFlow = ai.defineFlow(
  {
    name: 'generateTarotInterpretationFlow',
    inputSchema: GenerateTarotInterpretationInputSchema,
    outputSchema: GenerateTarotInterpretationOutputSchema,
  },
  async ({ userId, ...input }) => {
    // 1. Deduct credits first
    const deductionResult = await deductCredit(userId, READING_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }
    
    const maxRetries = 3;

    // 2. Generate the text interpretation and the mandala prompt with retry logic.
    let promptOutput;
    let textAttempt = 0;
    while (textAttempt < maxRetries) {
      try {
        const { output } = await tarotInterpretationPrompt(input);
        promptOutput = output;
        break; // Success
      } catch (error: any) {
        textAttempt++;
        if (textAttempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Tarot text after ${textAttempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${textAttempt} for Tarot text failed with 503. Retrying in ${textAttempt}s...`);
        await sleep(textAttempt * 1000);
      }
    }

    if (!promptOutput) {
      throw new Error('Failed to generate reading interpretation text after multiple retries.');
    }

    // 3. Generate the mandala image using the prompt created in the previous step, with retry logic.
    let media;
    let imageAttempt = 0;
    while (imageAttempt < maxRetries) {
      try {
        const result = await ai.generate({
          model: 'googleai/gemini-2.0-flash-preview-image-generation',
          prompt: promptOutput.mandalaPrompt,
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
          console.error(`Failed to generate Tarot mandala image after ${imageAttempt} attempts.`, error);
          media = null; // Proceed without image
          break;
        }
        console.warn(`Attempt ${imageAttempt} for Tarot mandala image failed with 503. Retrying in ${imageAttempt}s...`);
        await sleep(imageAttempt * 1000);
      }
    }
    
    // 4. Combine results and return.
    return {
      interpretation: promptOutput.interpretation,
      mandalaImageUri: media?.url,
    };
  }
);
